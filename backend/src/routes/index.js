const router = require("express").Router();
const bookRoutes = require("./bookRoutes");
const reviewRoutes = require("./reviewRoutes");
const uploadRoutes = require("./uploadRoutes");
const profileRoutes = require("./profileRoutes");
const digitalResourceRoutes = require("./digitalResourceRoutes");

router.get("/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

router.use("/auth", require("./authRoutes"));

router.use("/books", bookRoutes);
router.use("/books/:bookId/reviews", reviewRoutes);
router.use("/reviews", reviewRoutes);
router.use("/uploads", uploadRoutes);
router.use("/profile", profileRoutes);
router.use("/reservations", require("./reservationRoutes"));
router.use("/loans", require("./loanRoutes"));
router.use("/digital-resources", digitalResourceRoutes);


module.exports = router;
