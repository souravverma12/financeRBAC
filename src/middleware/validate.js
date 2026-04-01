/*
  Simple validation middleware without external validator libraries.
  Keeps the codebase lightweight and shows understanding of validation logic.
*/

const validateRegister = (req, res, next) => {
  const { name, email, password, role } = req.body;
  const errors = [];

  if (!name || name.trim().length < 2) {
    errors.push("Name must be at least 2 characters.");
  }

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push("A valid email is required.");
  }

  if (!password || password.length < 6) {
    errors.push("Password must be at least 6 characters.");
  }

  const allowedRoles = ["viewer", "analyst", "admin"];
  if (role && !allowedRoles.includes(role)) {
    errors.push(`Role must be one of: ${allowedRoles.join(", ")}.`);
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push("A valid email is required.");
  }

  if (!password) {
    errors.push("Password is required.");
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

const validateRecord = (req, res, next) => {
  const { amount, type, category, date } = req.body;
  const errors = [];

  if (amount === undefined || amount === null || isNaN(amount) || Number(amount) <= 0) {
    errors.push("Amount must be a positive number.");
  }

  if (!type || !["income", "expense"].includes(type)) {
    errors.push("Type must be 'income' or 'expense'.");
  }

  if (!category || category.trim().length === 0) {
    errors.push("Category is required.");
  }

  if (date && isNaN(new Date(date).getTime())) {
    errors.push("Date must be a valid date.");
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

const validateUpdateUser = (req, res, next) => {
  const { role, status } = req.body;
  const errors = [];

  if (role && !["viewer", "analyst", "admin"].includes(role)) {
    errors.push("Role must be viewer, analyst, or admin.");
  }

  if (status && !["active", "inactive"].includes(status)) {
    errors.push("Status must be active or inactive.");
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

module.exports = { validateRegister, validateLogin, validateRecord, validateUpdateUser };
