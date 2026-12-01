const router = require("express").Router({ mergeParams: true });
const { protect } = require("../middleware/auth");
const {
  getBookReviews,
  createOrUpdateReview,
  deleteReview,
} = require("../controllers/reviewController");

// public (تحت /api/books/:bookId/reviews)
router.get("/", getBookReviews);

// protected (تحت /api/books/:bookId/reviews)
router.post("/", protect, createOrUpdateReview);

// protected (تحت /api/reviews/:id)
router.delete("/:id", protect, deleteReview);

module.exports = router;
