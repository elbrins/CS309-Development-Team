const router = require("express").Router();
const { protect, restrictTo } = require("../middleware/auth");
const pdfUpload = require("../middleware/pdfUpload");
const { createResource, listResources, setApproval } = require("../controllers/digitalResourceController");

router.use(protect);

router.get("/", listResources);
router.post("/", restrictTo("librarian"), pdfUpload.single("pdf"), createResource);
router.patch("/:id/approval", restrictTo("librarian"), setApproval);

module.exports = router;