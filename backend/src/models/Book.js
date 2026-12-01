const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    author: {
      type: String,
      required: [true, "Author is required"],
      trim: true,
    },
    isbn: { type: String, trim: true, unique: true, sparse: true },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    description: { type: String, trim: true, default: "" },
    coverUrl: { type: String, default: "" },
    totalCopies: {
      type: Number,
      required: [true, "totalCopies is required"],
      min: [0, "totalCopies cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "totalCopies must be a whole number",
      },
    },
    availableCopies: {
      type: Number,
      min: [0, "availableCopies cannot be negative"],
    },
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

// أول ما الكتاب يتعمل، النسخ المتاحة = كل النسخ
bookSchema.pre("validate", function () {
  if (this.isNew && this.availableCopies == null) {
    this.availableCopies = this.totalCopies;
  }
});

// الشكل اللي بيرجع للفرونت حسب API Contract
bookSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});
bookSchema.index({ category: 1, availableCopies: 1 });
bookSchema.index({ title: "text", author: "text" });

module.exports = mongoose.model("Book", bookSchema);
