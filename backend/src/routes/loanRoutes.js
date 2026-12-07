const router = require("express").Router();
const { protect, restrictTo } = require("../middleware/auth");
const { returnLoan, myLoans, listLoans } = require("../controllers/loanController");

router.use(protect);

router.get("/mine", restrictTo("student"), myLoans);
router.get("/", restrictTo("librarian"), listLoans);
router.post("/:id/return", restrictTo("librarian"), returnLoan);

module.exports = router;