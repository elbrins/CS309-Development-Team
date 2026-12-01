const router = require("express").Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

router.use("/auth", require("./authRoutes"));

module.exports = router;