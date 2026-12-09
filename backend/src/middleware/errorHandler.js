module.exports = (err, req, res, next) => {
  const isProd = process.env.NODE_ENV === "production";
  let status = err.statusCode || 500;
  let message = err.message || "Server error";

  if (err.name === "ValidationError") {
    status = 400;
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    message =
      field === "email" ? "Email already used"
      : field === "isbn" ? "A book with this ISBN already exists"
      : "This value already exists";
  } else if (err.name === "MulterError") {
    status = 400;
    message = err.field === "pdf" ? "The PDF must be 15 MB or smaller." : "The image must be 5 MB or smaller.";  }

  if (status >= 500) {
    console.error(err); // real error stays in the server log
    if (isProd) message = "Server error"; // client sees nothing internal
  }

  res.status(status).json({ message, ...(!isProd && { stack: err.stack }) });
};