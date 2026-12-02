const mongoose = require("mongoose");
const Book = require("../models/Book");
const Review = require("../models/Review");
const Loan = require("../models/Loan");
const AppError = require("../utils/AppError");

function handleReviewDbError(err) {
  if (err.name === "ValidationError") {
    const first = Object.values(err.errors)[0];
    const message =
      first.name === "CastError" ?
        `Invalid value for ${first.path}`
      : first.message;
    throw new AppError(message, 400);
  }
  if (err.name === "CastError") {
    throw new AppError(`Invalid value for ${err.path}`, 400);
  }
  throw err;
}

async function findBookOr404(bookId) {
  if (!mongoose.isValidObjectId(bookId)) {
    throw new AppError("Book not found", 404);
  }
  const book = await Book.findById(bookId);
  if (!book) {
    throw new AppError("Book not found", 404);
  }
  return book;
}

async function findReviewOr404(reviewId) {
  if (!mongoose.isValidObjectId(reviewId)) {
    throw new AppError("Review not found", 404);
  }
  const review = await Review.findById(reviewId);
  if (!review) {
    throw new AppError("Review not found", 404);
  }
  return review;
}

async function recalculateBookRating(bookId) {
  const stats = await Review.aggregate([
    { $match: { book: new mongoose.Types.ObjectId(bookId) } },
    {
      $group: {
        _id: "$book",
        reviewCount: { $sum: 1 },
        averageRating: { $avg: "$rating" },
      },
    },
  ]);

  if (stats.length > 0) {
    await Book.findByIdAndUpdate(bookId, {
      reviewCount: stats[0].reviewCount,
      averageRating: Number(stats[0].averageRating.toFixed(1)),
    });
  } else {
    await Book.findByIdAndUpdate(bookId, {
      reviewCount: 0,
      averageRating: 0,
    });
  }
}

// GET /api/books/:bookId/reviews
async function getBookReviews(req, res) {
  const book = await findBookOr404(req.params.bookId);

  const reviews = await Review.find({ book: book._id })
    .populate("user", "name role")
    .sort({ createdAt: -1 });

  res.json({
    reviews,
    count: reviews.length,
    averageRating: book.averageRating,
    reviewCount: book.reviewCount,
  });
}

// POST /api/books/:bookId/reviews  (protected)
async function createOrUpdateReview(req, res) {
  const book = await findBookOr404(req.params.bookId);

  const userId = req.user?.id || req.user?._id;
  if (!userId) {
    throw new AppError("Not authenticated", 401);
  }

  if (req.user.role !== "student") {
    throw new AppError("Only students can review books", 403);
  }
  const returned = await Loan.exists({
    user: userId,
    book: book._id,
    returnedAt: { $ne: null },
  });
  if (!returned) {
    throw new AppError("You can only review a book after returning it", 403);
  }

  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new AppError("Rating must be a whole number from 1 to 5", 400);
  }

  const comment =
    req.body.comment !== undefined ? String(req.body.comment).trim() : "";

  try {
    const review = await Review.findOneAndUpdate(
      { book: book._id, user: userId },
      { rating, comment },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    await recalculateBookRating(book._id);

    const updatedBook = await Book.findById(book._id).select(
      "averageRating reviewCount",
    );

    res.status(201).json({
      review,
      averageRating: updatedBook.averageRating,
      reviewCount: updatedBook.reviewCount,
    });
  } catch (err) {
    handleReviewDbError(err);
  }
}

// DELETE /api/reviews/:id  (protected)
async function deleteReview(req, res) {
  const review = await findReviewOr404(req.params.id);

  const userId = req.user?.id || req.user?._id;
  const isOwner = review.user.toString() === String(userId);
  const isStaff = req.user?.role === "librarian";

  if (!isOwner && !isStaff) {
    throw new AppError("Not allowed", 403);
  }

  const bookId = review.book;
  await review.deleteOne();
  await recalculateBookRating(bookId);

  res.json({ message: "Review deleted" });
}

module.exports = { getBookReviews, createOrUpdateReview, deleteReview };
