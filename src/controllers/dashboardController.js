const dashboardService = require("../services/dashboardService");

const getSummary = async (req, res, next) => {
  try {
    const summary = await dashboardService.getSummary();
    res.status(200).json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
};

const getCategoryWiseTotals = async (req, res, next) => {
  try {
    const data = await dashboardService.getCategoryWiseTotals();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getRecentActivity = async (req, res, next) => {
  try {
    const { limit } = req.query;
    const records = await dashboardService.getRecentActivity(limit || 5);
    res.status(200).json({ success: true, data: { recentActivity: records } });
  } catch (error) {
    next(error);
  }
};

const getMonthlyTrends = async (req, res, next) => {
  try {
    const { year } = req.query;
    const trends = await dashboardService.getMonthlyTrends({ year });
    res.status(200).json({ success: true, data: { monthlyTrends: trends } });
  } catch (error) {
    next(error);
  }
};

const getWeeklyTrends = async (req, res, next) => {
  try {
    const trends = await dashboardService.getWeeklyTrends();
    res.status(200).json({ success: true, data: { weeklyTrends: trends } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSummary, getCategoryWiseTotals, getRecentActivity, getMonthlyTrends, getWeeklyTrends };
