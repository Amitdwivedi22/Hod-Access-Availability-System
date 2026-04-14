import asyncHandler from "../utils/asyncHandler.js";

const getViewOnlyResource = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: "View-only resource granted",
    accessLevel: "student",
    user: {
      id: req.user._id,
      name: req.user.name,
      role: req.user.role,
    },
  });
});

const getLimitedResource = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Limited resource granted",
    accessLevel: "faculty",
    user: {
      id: req.user._id,
      name: req.user.name,
      role: req.user.role,
    },
  });
});

const getFullAccessResource = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Full access resource granted",
    accessLevel: "hod",
    user: {
      id: req.user._id,
      name: req.user.name,
      role: req.user.role,
    },
  });
});

export { getViewOnlyResource, getLimitedResource, getFullAccessResource };
