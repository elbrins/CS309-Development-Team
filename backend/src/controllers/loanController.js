const Reservation = require("../models/Reservation");
const Loan = require("../models/Loan");
const Book = require("../models/Book");

const LOAN_DAYS = 14;
const populateLoan = (query) => query.populate("book", "title").populate("user", "name");

exports.checkout = async (req, res, next) => {
  try {
    const reservation = await Reservation.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { status: "checked_out" },
      { new: true }
    );
    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found or not pending" });
    }

    try {
      const dueDate = new Date(Date.now() + LOAN_DAYS * 24 * 60 * 60 * 1000);
      await Loan.insertMany(
        reservation.books.map((book) => ({
          reservation: reservation._id,
          book,
          user: reservation.user,
          dueDate,
        }))
      );
    } catch (err) {
      // Undo: remove any loans that were created and put the reservation back to pending
      await Loan.deleteMany({ reservation: reservation._id }).catch(() => {});
      await Reservation.findByIdAndUpdate(reservation._id, { status: "pending" }).catch(() => {});
      throw err;
    }

    const loans = await populateLoan(Loan.find({ reservation: reservation._id }));
    res.status(201).json({ reservation, loans });
  } catch (err) {
    next(err);
  }
};

exports.returnLoan = async (req, res, next) => {
  try {
    const loan = await Loan.findOneAndUpdate(
      { _id: req.params.id, returnedAt: null },
      { returnedAt: new Date() },
      { new: true }
    );
    if (!loan) {
      return res.status(404).json({ message: "Loan not found or already returned" });
    }
    await Book.findByIdAndUpdate(loan.book, { $inc: { availableCopies: 1 } });
    const stillOpen = await Loan.countDocuments({ reservation: loan.reservation, returnedAt: null });
    if (stillOpen === 0) {
      await Reservation.findByIdAndUpdate(loan.reservation, { status: "returned" });
    }
    res.json({ loan: await populateLoan(Loan.findById(loan._id)) });
  } catch (err) {
    next(err);
  }
};

exports.myLoans = async (req, res, next) => {
  try {
    const loans = await populateLoan(Loan.find({ user: req.user._id }).sort({ borrowedAt: -1 }));
    res.json({ loans });
  } catch (err) {
    next(err);
  }
};

exports.listLoans = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status === "active" ? { returnedAt: null } : status === "returned" ? { returnedAt: { $ne: null } } : {};
    const loans = await populateLoan(Loan.find(filter).sort({ borrowedAt: -1 }));
    res.json({ loans });
  } catch (err) {
    next(err);
  }
};