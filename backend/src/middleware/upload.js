// const fs = require("fs");
// const path = require("path");
const multer = require("multer");
const AppError = require("../utils/AppError");


const storage = multer.memoryStorage();


// const uploadDir = path.join(__dirname, "../../uploads/covers");
// fs.mkdirSync(uploadDir, { recursive: true });

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, uploadDir);
//   },
//   filename: (req, file, cb) => {
//     const ext = path.extname(file.originalname || "").toLowerCase();
//     const safeExt =
//       [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext) ? ext : ".jpg";
//     const uniqueName = `cover-${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`;
//     cb(null, uniqueName);
//   },
// });

function fileFilter(req, file, cb) {
  const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(
      new AppError("Only image files (JPG, PNG, WEBP, GIF) are allowed", 400),
      false,
    );
  }

  cb(null, true);
}

const uploadCover = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

module.exports = { uploadCover };
