const AppError = require("../utils/AppError");

function validationErrorHandler(err, req, res, next) {
  if (err && err.name === "CastError") {
    return next(new AppError(`Invalid ${err.path}: ${err.value}`, 400));
  }

  if (err && err.code === 11000) {
    const fields = Object.keys(err.keyValue || {});
    const target = fields.length > 0 ? fields.join(", ") : "field";
    return next(new AppError(`Duplicate value for ${target}`, 409));
  }

  if (err && err.name === "ValidationError") {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return next(new AppError(messages.join(". ") || "Validation failed", 400));
  }

  return next(err);
}

module.exports = validationErrorHandler;
