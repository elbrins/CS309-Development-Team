const mongoose = require("mongoose");
const AppError = require("./AppError");

function isValidObjectId(id) {
  return typeof id === "string" && mongoose.Types.ObjectId.isValid(id);
}

function assertValidObjectId(id, label = "ID") {
  if (!isValidObjectId(id)) {
    throw new AppError(`Invalid ${label}`, 400);
  }
}

function requireFields(obj = {}, fields = []) {
  const missing = fields.filter((field) => {
    const val = obj[field];
    return val === undefined || val === null || String(val).trim() === "";
  });

  if (missing.length > 0) {
    throw new AppError(`Missing required fields: ${missing.join(", ")}`, 400);
  }
}

function validateStringLengths(fieldsMap = {}) {
  for (const [fieldName, config] of Object.entries(fieldsMap)) {
    const value = config.value;
    if (value === undefined || value === null) continue;

    if (typeof value !== "string") {
      throw new AppError(`${fieldName} must be a string`, 400);
    }

    const trimmedLength = value.trim().length;
    if (typeof config.min === "number" && trimmedLength < config.min) {
      throw new AppError(
        `${fieldName} must be at least ${config.min} characters`,
        400,
      );
    }
    if (typeof config.max === "number" && trimmedLength > config.max) {
      throw new AppError(
        `${fieldName} cannot exceed ${config.max} characters`,
        400,
      );
    }
  }
}

function validatePositiveInt(
  value,
  fieldName,
  { allowZero = false, max } = {},
) {
  const num = Number(value);
  const validMin = allowZero ? num >= 0 : num > 0;

  if (!Number.isInteger(num) || !validMin) {
    throw new AppError(
      `${fieldName} must be a ${allowZero ? "non-negative" : "positive"} integer`,
      400,
    );
  }

  if (typeof max === "number" && num > max) {
    throw new AppError(`${fieldName} cannot exceed ${max}`, 400);
  }

  return num;
}

function validateEnum(value, allowedValues, fieldName) {
  if (value === undefined || value === null || value === "") return;
  if (!allowedValues.includes(value)) {
    throw new AppError(
      `Invalid ${fieldName}. Allowed values: ${allowedValues.join(", ")}`,
      400,
    );
  }
}

/**
 * قواعد الحجز الافتراضية:
 * - ممنوع حجز نفس الكتاب أكثر من مرة وهو في حالة pending أو active/reserved
 * - يجب أن يكون availableCopies > 0
 * - حد أقصى لعدد الحجوزات النشطة لكل طالب (افتراضياً 3، قابل للتعديل عبر MAX_ACTIVE_RESERVATIONS)
 */
async function assertCanReserveBook({
  ReservationModel,
  BookModel,
  userId,
  bookId,
  maxActiveReservations = Number(process.env.MAX_ACTIVE_RESERVATIONS) || 3,
  activeStatuses = ["pending", "active", "reserved"],
}) {
  assertValidObjectId(userId, "user ID");
  assertValidObjectId(bookId, "book ID");

  const book = await BookModel.findById(bookId);
  if (!book) {
    throw new AppError("Book not found", 404);
  }

  const available =
    typeof book.availableCopies === "number" ? book.availableCopies : 1;
  if (available <= 0) {
    throw new AppError("No copies available for reservation", 409);
  }

  const duplicate = await ReservationModel.findOne({
    user: userId,
    book: bookId,
    status: { $in: activeStatuses },
  });
  if (duplicate) {
    throw new AppError(
      "You already have an active reservation for this book",
      409,
    );
  }

  const activeCount = await ReservationModel.countDocuments({
    user: userId,
    status: { $in: activeStatuses },
  });
  if (activeCount >= maxActiveReservations) {
    throw new AppError(
      `Maximum active reservations limit (${maxActiveReservations}) reached`,
      400,
    );
  }

  return book;
}

module.exports = {
  isValidObjectId,
  assertValidObjectId,
  requireFields,
  validateStringLengths,
  validatePositiveInt,
  validateEnum,
  assertCanReserveBook,
};
