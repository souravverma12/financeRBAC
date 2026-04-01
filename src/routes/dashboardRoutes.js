const express = require("express");
const router = express.Router();
const {
  getSummary,
  getCategoryWiseTotals,
  getRecentActivity,
  getMonthlyTrends,
  getWeeklyTrends,
} = require("../controllers/dashboardController");
const { protect } = require("../middleware/auth");

/*
  Dashboard routes — accessible by ALL roles (viewer, analyst, admin).
  Viewers can ONLY access these endpoints, nothing else.
*/

// GET /api/dashboard/summary
router.get("/summary", protect, getSummary);

// GET /api/dashboard/categories
router.get("/categories", protect, getCategoryWiseTotals);

// GET /api/dashboard/recent?limit=5
router.get("/recent", protect, getRecentActivity);

// GET /api/dashboard/trends/monthly?year=2026
router.get("/trends/monthly", protect, getMonthlyTrends);

// GET /api/dashboard/trends/weekly
router.get("/trends/weekly", protect, getWeeklyTrends);

module.exports = router;
