const router = require("express").Router();
const { protect, optionalProtect, restrictTo } = require("../middleware/auth");
const pdfUpload = require("../middleware/pdfUpload");
const { createResource, listResources, setApproval } = require("../controllers/digitalResourceController");

router.get("/", optionalProtect, listResources);
router.use(protect);
router.post("/", restrictTo("librarian"), pdfUpload.single("pdf"), createResource);
router.patch("/:id/approval", restrictTo("librarian"), setApproval);

module.exports = router;