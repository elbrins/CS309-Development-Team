const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema(
  {
    reservation: { type: mongoose.Schema.Types.ObjectId, ref: "Reservation", required: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    borrowedAt: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    returnedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

loanSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id;
    ret.reservationId = ret.reservation;
    delete ret._id;
    delete ret.__v;
    delete ret.reservation;
    return ret;
  },
});

module.exports = mongoose.model("Loan", loanSchema);