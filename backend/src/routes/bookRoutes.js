const router = require("express").Router();
const { protect, restrictTo } = require("../middleware/auth");
const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} = require("../controllers/bookController");

// public
router.get("/", getBooks);
router.get("/:id", getBookById);

// librarian Only
router.post("/", protect, restrictTo("librarian"), createBook);
router.put("/:id", protect, restrictTo("librarian"), updateBook);
router.delete("/:id", protect, restrictTo("librarian"), deleteBook);

module.exports = router;
