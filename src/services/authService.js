const User = require("../models/User");
const { generateToken } = require("../utils/jwt");

/*
  Auth Service — keeps controller thin, business logic lives here.
*/

const register = async ({ name, email, password, role }) => {
  // Prevent duplicate emails
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    const error = new Error("Email already registered.");
    error.statusCode = 409;
    throw error;
  }

  const user = await User.create({ name, email, password, role: role || "viewer" });
  const token = generateToken(user._id);

  return { user, token };
};

const login = async ({ email, password }) => {
  // Include password for comparison (select: false by default)
  const user = await User.findOne({ email: email.toLowerCase(), isDeleted: false }).select("+password");

  if (!user) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  if (user.status === "inactive") {
    const error = new Error("Account is inactive. Contact an admin.");
    error.statusCode = 403;
    throw error;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  const token = generateToken(user._id);
  return { user, token };
};

module.exports = { register, login };
