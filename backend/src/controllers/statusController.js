import HodStatus from "../models/HodStatus.js";
import ActivityLog from "../models/ActivityLog.js";
import departments from "../constants/departments.js";
import asyncHandler from "../utils/asyncHandler.js";

const getCurrentStatus = asyncHandler(async (req, res) => {
  const department = req.query.department || "General Administration";
  const currentStatus = await HodStatus.findOne({ department })
    .sort({ updatedAt: -1 })
    .populate("updatedBy", "name email role");

  if (!currentStatus) {
    return res.status(200).json({
      success: true,
      data: {
        department,
        status: "Not Available",
        lastUpdatedAt: null,
        updatedBy: null,
        timeSlots: [],
      },
    });
  }

  return res.status(200).json({
    success: true,
    data: {
      department: currentStatus.department,
      status: currentStatus.status,
      lastUpdatedAt: currentStatus.lastUpdatedAt,
      updatedBy: currentStatus.updatedBy,
      timeSlots: currentStatus.timeSlots,
    },
  });
});

const getActivityLogs = asyncHandler(async (req, res) => {
  const { department, limit = 20 } = req.query;
  const filters = {};

  if (department) {
    filters.department = department;
  }

  const logs = await ActivityLog.find(filters)
    .populate("actor", "name email role department")
    .sort({ createdAt: -1 })
    .limit(Number(limit));

  res.status(200).json({
    success: true,
    data: logs,
  });
});

const getDepartments = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    data: departments,
  });
});

export { getCurrentStatus, getActivityLogs, getDepartments };
