import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

const searchUsers = asyncHandler(async (req, res) => {
  const { role, department, search = "" } = req.query;
  const filters = {};

  if (role) {
    filters.role = role;
  }

  if (department) {
    filters.department = department;
  }

  if (search.trim()) {
    filters.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { email: { $regex: search.trim(), $options: "i" } },
    ];
  }

  const users = await User.find(filters)
    .select("name email role department createdAt")
    .sort({ name: 1 })
    .limit(100);

  res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
});

export { searchUsers };
