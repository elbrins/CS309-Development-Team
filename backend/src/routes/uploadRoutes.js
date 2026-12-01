const router = require("express").Router();
const { protect, restrictTo } = require("../middleware/auth");
const { uploadCover } = require("../middleware/upload");
const { uploadBookCover } = require("../controllers/uploadController");

router.post(
  "/cover",
  protect,
  restrictTo("librarian", "admin"),
  uploadCover.single("cover"),
  uploadBookCover,
);

module.exports = router;
