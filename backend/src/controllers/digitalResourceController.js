const mongoose = require("mongoose");
const DigitalResource = require("../models/DigitalResource");
const AppError = require("../utils/AppError");

function buildFileUrl(req, filename) {
  const protocol = req.headers["x-forwarded-proto"] || req.protocol;
  const host = req.get("host");
  return `${protocol}://${host}/uploads/pdfs/${filename}`;
}

// POST /api/digital-resources
async function createDigitalResource(req, res) {
  if (!req.file) {
    throw new AppError("Please upload a valid PDF file", 400);
  }

  const title = (req.body?.title || "").trim();
  if (!title) {
    throw new AppError("Title is required", 400);
  }

  const userId = req.user?._id || req.user?.id;
  if (!userId) {
    throw new AppError("Not authenticated", 401);
  }

  const resource = await DigitalResource.create({
    title,
    description: (req.body?.description || "").trim(),
    category: (req.body?.category || "General").trim(),
    fileUrl: buildFileUrl(req, req.file.filename),
    fileName: req.file.originalname,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
    status: "pending",
    uploadedBy: userId,
  });

  res.status(201).json({ resource });
}

// GET /api/digital-resources
async function getDigitalResources(req, res) {
  const role = req.user?.role;
  const isStaff = role === "librarian" || role === "admin";

  const filter = {};

  if (!isStaff) {
    filter.status = "approved";
  } else if (req.query?.status) {
    const allowedStatuses = ["pending", "approved", "rejected"];
    if (!allowedStatuses.includes(req.query.status)) {
      throw new AppError("Invalid status filter", 400);
    }
    filter.status = req.query.status;
  }

  if (req.query?.category) {
    filter.category = String(req.query.category).trim();
  }

  const resources = await DigitalResource.find(filter)
    .populate("uploadedBy", "name email role")
    .populate("reviewedBy", "name email role")
    .sort({ createdAt: -1 });

  res.status(200).json({ resources });
}

// PATCH /api/digital-resources/:id/approve
async function approveDigitalResource(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid resource ID", 400);
  }

  const reviewerId = req.user?._id || req.user?.id;
  const resource = await DigitalResource.findByIdAndUpdate(
    id,
    {
      status: "approved",
      rejectionReason: "",
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
    },
    { new: true, runValidators: true },
  );

  if (!resource) {
    throw new AppError("Digital resource not found", 404);
  }

  res.status(200).json({ resource });
}

// PATCH /api/digital-resources/:id/reject
async function rejectDigitalResource(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid resource ID", 400);
  }

  const reviewerId = req.user?._id || req.user?.id;
  const reason =
    typeof req.body?.reason === "string" ? req.body.reason.trim() : "";

  const resource = await DigitalResource.findByIdAndUpdate(
    id,
    {
      status: "rejected",
      rejectionReason: reason,
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
    },
    { new: true, runValidators: true },
  );

  if (!resource) {
    throw new AppError("Digital resource not found", 404);
  }

  res.status(200).json({ resource });
}

module.exports = {
  createDigitalResource,
  getDigitalResources,
  approveDigitalResource,
  rejectDigitalResource,
};
