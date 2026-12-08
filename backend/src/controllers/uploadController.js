const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const Book = require("../models/Book");
const AppError = require("../utils/AppError");
const { enabled, uploadBuffer } = require("../utils/cloudinary");

async function saveCover(file, req) {
  if (enabled) {
    const result = await uploadBuffer(file.buffer, {
      folder: "smart-library/covers",
      resource_type: "image",
    });
    return result.secure_url;
  }
  // No keys: keep the old local-disk behavior for development
  const ext = path.extname(file.originalname || "").toLowerCase();
  const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext) ? ext : ".jpg";
  const name = `cover-${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`;
  const dir = path.join(__dirname, "../../uploads/covers");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), file.buffer);
  return `${req.protocol}://${req.get("host")}/uploads/covers/${name}`;
}

// POST /api/uploads/cover  (multipart: cover file + bookId)
async function uploadBookCover(req, res) {
  if (!req.file) {
    throw new AppError("Please upload an image file with field name 'cover'", 400);
  }

  const coverUrl = await saveCover(req.file, req);

  const bookId = req.params.id || req.body?.bookId;
  let book = null;
  if (bookId) {
    if (!mongoose.isValidObjectId(bookId)) throw new AppError("Book not found", 404);
    book = await Book.findByIdAndUpdate(bookId, { coverUrl }, { new: true, runValidators: true });
    if (!book) throw new AppError("Book not found", 404);
  }

  res.status(201).json({ coverUrl, ...(book ? { book } : {}) });
}

module.exports = { uploadBookCover };