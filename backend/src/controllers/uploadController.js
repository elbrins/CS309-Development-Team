const mongoose = require("mongoose");
const Book = require("../models/Book");
const AppError = require("../utils/AppError");

// POST /api/uploads/cover  (or /api/books/:id/cover)
async function uploadBookCover(req, res) {
  if (!req.file) {
    throw new AppError(
      "Please upload an image file with field name 'cover'",
      400,
    );
  }

  const relativePath = `/uploads/covers/${req.file.filename}`;
  const baseUrl = `${req.protocol}://${req.get("host")}`;
  const coverUrl = `${baseUrl}${relativePath}`;

  const bookId = req.params.id || req.body?.bookId;
  let book = null;

  if (bookId) {
    if (!mongoose.isValidObjectId(bookId)) {
      throw new AppError("Book not found", 404);
    }
    book = await Book.findByIdAndUpdate(
      bookId,
      { coverUrl },
      { new: true, runValidators: true },
    );
    if (!book) {
      throw new AppError("Book not found", 404);
    }
  }

  res.status(201).json({
    coverUrl,
    url: relativePath,
    filename: req.file.filename,
    ...(book ? { book } : {}),
  });
}

module.exports = { uploadBookCover };
