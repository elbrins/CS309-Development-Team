const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const uploadPdf = require("../middleware/pdfUpload");
const {
  createDigitalResource,
  getDigitalResources,
  approveDigitalResource,
  rejectDigitalResource,
} = require("../controllers/digitalResourceController");

router.get(
  "/",
  async (req, res, next) => {
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      return protect(req, res, next);
    }
    return next();
  },
  getDigitalResources,
);

router.post("/", protect, uploadPdf.single("file"), createDigitalResource);

router.patch(
  "/:id/approve",
  protect,
  authorize("librarian", "admin"),
  approveDigitalResource,
);

router.patch(
  "/:id/reject",
  protect,
  authorize("librarian", "admin"),
  rejectDigitalResource,
);

module.exports = router;
