const fs = require("fs");
const mongoose = require("mongoose");
const DigitalResource = require("../models/DigitalResource");
const Book = require("../models/Book");
const AppError = require("../utils/AppError");

// The shape from the API contract: { id, bookId, bookTitle, pdfUrl, status }
const format = (r) => ({
  id: r.id,
  bookId: r.book ? String(r.book._id || r.book) : "",
  bookTitle: r.book?.title || "",
  book: r.book ? { id: String(r.book._id || r.book), title: r.book.title || "" } : null,
  pdfUrl: r.pdfUrl,
  status: r.status,
  createdAt: r.createdAt,
});

const removeFile = (file) => file && fs.unlink(file.path, () => {});

// POST /api/digital  (librarian) multipart: bookId + pdf
exports.createResource = async (req, res) => {
  if (!req.file) {
    throw new AppError("Please upload a PDF file with field name 'pdf'", 400);
  }
  const { bookId } = req.body || {};
  if (!bookId || !mongoose.isValidObjectId(bookId)) {
    removeFile(req.file);
    throw new AppError("A valid bookId is required", 400);
  }
  const book = await Book.findById(bookId);
  if (!book) {
    removeFile(req.file);
    throw new AppError("Book not found", 404);
  }

  const pdfUrl = `${req.protocol}://${req.get("host")}/uploads/pdfs/${req.file.filename}`;
  const resource = await DigitalResource.create({
    book: book._id,
    pdfUrl,
    filename: req.file.originalname,
    uploadedBy: req.user._id,
  });
  await resource.populate("book", "title");
  res.status(201).json({ resource: format(resource) });
};

// GET /api/digital  (logged in): students see approved only, librarians see all
exports.listResources = async (req, res) => {
  const filter = req.user?.role === "librarian" ? {} : { status: "approved" };
  if (req.query.bookId && mongoose.isValidObjectId(req.query.bookId)) {
    filter.book = req.query.bookId;
  }
  const items = await DigitalResource.find(filter).sort({ createdAt: -1 }).populate("book", "title");
  res.json({ resources: items.map(format) });
};

// PATCH /api/digital/:id/approval  (librarian) body { approved: true | false }
exports.setApproval = async (req, res) => {
  const approved = req.body?.approved;
  if (typeof approved !== "boolean") {
    throw new AppError("approved must be true or false", 400);
  }
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Resource not found", 404);
  }
  const resource = await DigitalResource.findByIdAndUpdate(
    req.params.id,
    { status: approved ? "approved" : "rejected", approvedBy: req.user._id },
    { new: true }
  ).populate("book", "title");
  if (!resource) throw new AppError("Resource not found", 404);
  res.json({ resource: format(resource) });
};