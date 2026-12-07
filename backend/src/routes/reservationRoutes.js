const router = require("express").Router();
const { protect, restrictTo } = require("../middleware/auth");
const {
  createReservation, myReservations, listReservations, cancelReservation,
} = require("../controllers/reservationController");

const { checkout } = require("../controllers/loanController");

router.use(protect);

router.post("/:id/checkout", restrictTo("librarian"), checkout);
router.post("/", restrictTo("student"), createReservation);
router.get("/mine", restrictTo("student"), myReservations);
router.get("/", restrictTo("librarian"), listReservations);
router.patch("/:id/cancel", restrictTo("student"), cancelReservation);

module.exports = router;