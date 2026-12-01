const User = require("../models/User");
const AppError = require("../utils/AppError");

// GET /api/profile
async function getProfile(req, res) {
  const userId = req.user?._id || req.user?.id;
  const user = await User.findById(userId).select("-password");

  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.status(200).json({ user });
}

// PUT /api/profile (or PATCH /api/profile)
async function updateProfile(req, res) {
  const userId = req.user?._id || req.user?.id;

  const allowedFields = ["name", "phone", "department", "studentId"];
  const updates = {};

  for (const field of allowedFields) {
    if (
      Object.prototype.hasOwnProperty.call(req.body || {}, field) &&
      req.body[field] !== undefined
    ) {
      updates[field] =
        typeof req.body[field] === "string" ?
          req.body[field].trim()
        : req.body[field];
    }
  }

  if (updates.name !== undefined && updates.name.length === 0) {
    throw new AppError("Name cannot be empty", 400);
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError("No valid profile fields provided to update", 400);
  }

  const user = await User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true,
  }).select("-password");

  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.status(200).json({ user });
}

module.exports = { getProfile, updateProfile };
