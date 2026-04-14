import asyncHandler from "../utils/asyncHandler.js";

const getHodDashboard = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    dashboard: "hod",
    message: "Welcome to the HOD dashboard. Full administrative access granted.",
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      department: req.user.department,
    },
  });
});

const getFacultyDashboard = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    dashboard: "faculty",
    message: "Welcome to the Faculty dashboard. Limited academic access granted.",
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      department: req.user.department,
    },
  });
});

const getStudentDashboard = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    dashboard: "student",
    message: "Welcome to the Student dashboard. View-only access granted.",
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      department: req.user.department,
    },
  });
});

export { getHodDashboard, getFacultyDashboard, getStudentDashboard };
