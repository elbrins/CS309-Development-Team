const mongoose = require("mongoose");
const Loan = require("../models/Loan");
const Reservation = require("../models/Reservation");
const Book = require("../models/Book");

const populateAll = (query) => query.populate("user", "name").populate("books", "title");

exports.createReservation = async (req, res, next) => {
  const held = [];
  try {
    const { bookIds } = req.body || {};
    if (!Array.isArray(bookIds) || bookIds.length === 0) {
      return res.status(400).json({ message: "bookIds must be a non-empty list" });
    }

    // Normalize: lowercase, so the same id in a different letter case counts once
    const ids = [...new Set(bookIds.map((id) => String(id).toLowerCase()))];
    if (!ids.every((id) => mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: "Invalid id" });
    }

    // Rule: a student cannot reserve a book they already hold
    const [pendingRes, openLoans] = await Promise.all([
      Reservation.find({ user: req.user._id, status: "pending", books: { $in: ids } }).select("books"),
      Loan.find({ user: req.user._id, returnedAt: null, book: { $in: ids } }).select("book"),
    ]);
    const heldSet = new Set([
      ...pendingRes.flatMap((r) => r.books.map(String)),
      ...openLoans.map((l) => String(l.book)),
    ]);
    const alreadyHeld = ids.filter((id) => heldSet.has(id));
    if (alreadyHeld.length > 0) {
      return res.status(409).json({
        message: "You already hold some of these books. Remove them and try again.",
        alreadyHeldBookIds: alreadyHeld,
        unavailableBookIds: alreadyHeld,
      });
    }

    const unavailable = [];
    for (const id of ids) {
      const book = await Book.findOneAndUpdate(
        { _id: id, availableCopies: { $gt: 0 } },
        { $inc: { availableCopies: -1 } }
      );
      if (book) held.push(id);
      else unavailable.push(id);
    }

    if (unavailable.length > 0) {
      await Book.updateMany({ _id: { $in: held } }, { $inc: { availableCopies: 1 } });
      return res.status(409).json({
        message: "Some books are not available. Remove them and try again.",
        unavailableBookIds: unavailable,
      });
    }

    const created = await Reservation.create({ user: req.user._id, books: ids });
    held.length = 0; // the reservation exists now, so never release its copies by mistake
    const reservation = await populateAll(Reservation.findById(created._id));
    res.status(201).json({ reservation });
  } catch (err) {
    if (held.length > 0) {
      await Book.updateMany({ _id: { $in: held } }, { $inc: { availableCopies: 1 } }).catch(() => {});
    }
    next(err);
  }
};

exports.myReservations = async (req, res, next) => {
  try {
    const reservations = await populateAll(
      Reservation.find({ user: req.user._id }).sort({ createdAt: -1 })
    );
    res.json({ reservations });
  } catch (err) {
    next(err);
  }
};

exports.listReservations = async (req, res, next) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const reservations = await populateAll(Reservation.find(filter).sort({ createdAt: -1 }));
    res.json({ reservations });
  } catch (err) {
    next(err);
  }
};

exports.cancelReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id, status: "pending" },
      { status: "cancelled" },
      { new: true }
    );
    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found or cannot be cancelled" });
    }
    await Book.updateMany({ _id: { $in: reservation.books } }, { $inc: { availableCopies: 1 } });
    res.json({ reservation: await populateAll(Reservation.findById(reservation._id)) });
  } catch (err) {
    next(err);
  }
};