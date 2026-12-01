const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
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
router.post("/", protect, authorize("librarian"), createBook);
router.put("/:id", protect, authorize("librarian"), updateBook);
router.delete("/:id", protect, authorize("librarian"), deleteBook);

module.exports = router;
