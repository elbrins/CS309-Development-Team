const router = require("express").Router({ mergeParams: true });
const { protect } = require("../middleware/auth");
const {
  getBookReviews,
  createOrUpdateReview,
  deleteReview,
} = require("../controllers/reviewController");

// public (/api/books/:bookId/reviews)
router.get("/", getBookReviews);

// protected (/api/books/:bookId/reviews)
router.post("/", protect, createOrUpdateReview);

// protected (/api/reviews/:id)
router.delete("/:id", protect, deleteReview);

module.exports = router;
