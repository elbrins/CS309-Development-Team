module.exports = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || "Server error";
  if (err.name === "ValidationError") status = 400;
  if (err.code === 11000) {
    status = 409;
    message = "Email already used";
  }
  if (err.name === "CastError") {
  status = 400;
  message = "Invalid id";
  }
  res.status(status).json({
    message,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};