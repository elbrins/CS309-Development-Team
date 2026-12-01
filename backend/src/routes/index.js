const router = require("express").Router();
const bookRoutes = require("./bookRoutes");
const reviewRoutes = require("./reviewRoutes");
const uploadRoutes = require("./uploadRoutes");
const profileRoutes = require("./profileRoutes");

router.get("/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

router.use("/books", bookRoutes);
router.use("/books/:bookId/reviews", reviewRoutes);
router.use("/reviews", reviewRoutes);
router.use("/uploads", uploadRoutes);
router.use("/profile", profileRoutes);

module.exports = router;
