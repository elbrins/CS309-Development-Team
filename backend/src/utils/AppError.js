// خطأ له status code، الـ errorHandler الموجود بيقرا err.statusCode
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
