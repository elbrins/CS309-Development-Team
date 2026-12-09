const mongoose = require("mongoose");
const Book = require("../models/Book");
const AppError = require("../utils/AppError");
const {
  requireFields,
  validateStringLengths,
  validatePositiveInt,
} = require("../utils/validationHelpers");

const EDITABLE_FIELDS = [
  "title",
  "author",
  "isbn",
  "category",
  "description",
  "totalCopies",
];

function pickFields(body = {}) {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
}

function handleDbError(err) {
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
  if (err.code === 11000) {
    throw new AppError("A book with this ISBN already exists", 409);
  }
  throw err;
}

async function findBookOr404(id) {
  if (!mongoose.isValidObjectId(id)) throw new AppError("Book not found", 404);
  const book = await Book.findById(id);
  if (!book) throw new AppError("Book not found", 404);
  return book;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /api/books?page=1&limit=12
// GET /api/books?search=...&category=...&available=true&page=1&limit=12
async function getBooks(req, res) {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 100);

  const filter = {};

  const searchTerm = String(req.query.search || req.query.q || "").trim();
  if (searchTerm) {
    const regex = new RegExp(escapeRegex(searchTerm), "i");
    filter.$or = [{ title: regex }, { author: regex }];
  }

  const categoryParam = String(req.query.category || "").trim();
  if (categoryParam && categoryParam.toLowerCase() !== "all") {
    const categories = categoryParam
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    if (categories.length === 1) {
      filter.category = new RegExp(`^${escapeRegex(categories[0])}$`, "i");
    } else if (categories.length > 1) {
      filter.category = {
        $in: categories.map((c) => new RegExp(`^${escapeRegex(c)}$`, "i")),
      };
    }
  }

  if (
    req.query.available !== undefined &&
    String(req.query.available).trim() !== ""
  ) {
    const availableVal = String(req.query.available).trim().toLowerCase();
    if (availableVal === "true") {
      filter.availableCopies = { $gt: 0 };
    } else if (availableVal === "false") {
      filter.availableCopies = { $lte: 0 };
    }
  }

  const [books, total] = await Promise.all([
    Book.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Book.countDocuments(filter),
  ]);

  res.json({ books, page, totalPages: Math.ceil(total / limit), total });
}

// GET /api/books/:id
async function getBookById(req, res) {
  const book = await findBookOr404(req.params.id);
  res.json({ book });
}

// POST /api/books  (librarian)
async function createBook(req, res) {
  const data = pickFields(req.body);

  requireFields(data, ["title", "author"]);

  validateStringLengths({
    title: { value: data.title, min: 2, max: 200 },
    author: { value: data.author, min: 2, max: 120 },
    isbn: { value: data.isbn, min: 5, max: 30 },
    category: { value: data.category, min: 2, max: 80 },
    description: { value: data.description, max: 1500 },
  });

  if (data.totalCopies !== undefined) {
    data.totalCopies = validatePositiveInt(data.totalCopies, "totalCopies", {
      allowZero: true,
      max: 500,
    });
  }

  try {
    const book = await Book.create(data);
    res.status(201).json({ book });
  } catch (err) {
    handleDbError(err);
  }
}

// PUT /api/books/:id  (librarian)
async function updateBook(req, res) {
  const book = await findBookOr404(req.params.id);
  const data = pickFields(req.body);

  validateStringLengths({
    title: { value: data.title, min: 2, max: 200 },
    author: { value: data.author, min: 2, max: 120 },
    isbn: { value: data.isbn, min: 5, max: 30 },
    category: { value: data.category, min: 2, max: 80 },
    description: { value: data.description, max: 1500 },
  });

  if (data.totalCopies !== undefined) {
    const newTotal = validatePositiveInt(data.totalCopies, "totalCopies", {
      allowZero: true,
      max: 500,
    });
    const borrowed = book.totalCopies - book.availableCopies;
    if (newTotal < borrowed) {
      throw new AppError(
        `Cannot set totalCopies below ${borrowed}: that many copies are reserved or on loan`,
        409,
      );
    }
    book.availableCopies += newTotal - book.totalCopies;
    data.totalCopies = newTotal;
  }

  Object.assign(book, data);
  try {
    await book.save();
    res.json({ book });
  } catch (err) {
    handleDbError(err);
  }
}

// DELETE /api/books/:id  (librarian)
async function deleteBook(req, res) {
  const book = await findBookOr404(req.params.id);

  const { Reservation, Loan } = mongoose.models;
  const [openReservations, openLoans] = await Promise.all([
    Reservation ?
      Reservation.countDocuments({ books: book._id, status: "pending" })
    : 0,
    Loan ? Loan.countDocuments({ book: book._id, returnedAt: null }) : 0,
  ]);
  if (openReservations > 0 || openLoans > 0) {
    throw new AppError(
      "Cannot delete a book that has open reservations or loans",
      409,
    );
  }

  await book.deleteOne();
  res.json({ message: "Book deleted" });
}

module.exports = { getBooks, getBookById, createBook, updateBook, deleteBook };
