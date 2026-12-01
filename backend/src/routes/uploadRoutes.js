const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const { uploadCover } = require("../middleware/upload");
const { uploadBookCover } = require("../controllers/uploadController");

router.post(
  "/cover",
  protect,
  authorize("librarian", "admin"),
  uploadCover.single("cover"),
  uploadBookCover,
);

module.exports = router;
