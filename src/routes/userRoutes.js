const express = require("express");
const router = express.Router();
const { getAllUsers, getUserById, updateUser, deleteUser } = require("../controllers/userController");
const { protect, authorize } = require("../middleware/auth");
const { validateUpdateUser } = require("../middleware/validate");

// All user management routes — admin only
router.use(protect, authorize("admin"));

// GET /api/users?page=1&limit=10&status=active
router.get("/", getAllUsers);

// GET /api/users/:id
router.get("/:id", getUserById);

// PUT /api/users/:id  (update role, status, name)
router.put("/:id", validateUpdateUser, updateUser);

// DELETE /api/users/:id  (soft delete)
router.delete("/:id", deleteUser);

module.exports = router;
