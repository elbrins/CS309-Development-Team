const router = require("express").Router();
const bookRoutes = require("./bookRoutes");
const reviewRoutes = require("./reviewRoutes");

router.get("/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

router.use("/auth", require("./authRoutes"));

router.use("/books", bookRoutes);
router.use("/books/:bookId/reviews", reviewRoutes);
router.use("/reviews", reviewRoutes);

module.exports = router;
