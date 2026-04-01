const User = require("../models/User");

/*
  User Service — only admins can call most of these.
  Role-based restriction is enforced at the route/middleware level,
  but service also does safety checks.
*/

const getAllUsers = async ({ page = 1, limit = 10, status }) => {
  const query = { isDeleted: false };
  if (status) query.status = status;

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(query).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    User.countDocuments(query),
  ]);

  return {
    users,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getUserById = async (id) => {
  const user = await User.findOne({ _id: id, isDeleted: false });
  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }
  return user;
};

const updateUser = async (id, { role, status, name }) => {
  const user = await User.findOne({ _id: id, isDeleted: false });
  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  if (role) user.role = role;
  if (status) user.status = status;
  if (name) user.name = name;

  await user.save();
  return user;
};

// Soft delete — preserves data integrity for linked records
const deleteUser = async (id, requestingUserId) => {
  if (id === requestingUserId.toString()) {
    const error = new Error("You cannot delete your own account.");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({ _id: id, isDeleted: false });
  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  user.isDeleted = true;
  user.status = "inactive";
  await user.save();

  return { message: "User deleted successfully." };
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
