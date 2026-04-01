const Record = require("../models/Record");

/*
  Dashboard Service — aggregated financial summaries.
  Accessible by all roles (viewer, analyst, admin).
  This is where MongoDB aggregation pipeline shines.
*/

// Overall summary: total income, expenses, net balance
const getSummary = async () => {
  const result = await Record.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
  ]);

  const summary = { totalIncome: 0, totalExpenses: 0, netBalance: 0, incomeCount: 0, expenseCount: 0 };

  result.forEach((item) => {
    if (item._id === "income") {
      summary.totalIncome = item.total;
      summary.incomeCount = item.count;
    } else if (item._id === "expense") {
      summary.totalExpenses = item.total;
      summary.expenseCount = item.count;
    }
  });

  summary.netBalance = summary.totalIncome - summary.totalExpenses;
  return summary;
};

// Category-wise totals (e.g. food: 5000, salary: 50000)
const getCategoryWiseTotals = async () => {
  const result = await Record.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: { type: "$type", category: "$category" },
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
  ]);

  // Separate by type for cleaner response
  const income = {};
  const expense = {};

  result.forEach((item) => {
    if (item._id.type === "income") {
      income[item._id.category] = { total: item.total, count: item.count };
    } else {
      expense[item._id.category] = { total: item.total, count: item.count };
    }
  });

  return { income, expense };
};

// Recent activity — last N transactions
const getRecentActivity = async (limit = 5) => {
  const records = await Record.find({ isDeleted: false })
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .populate("createdBy", "name email");

  return records;
};

// Monthly trends — group records by month/year
const getMonthlyTrends = async ({ year }) => {
  const matchStage = { isDeleted: false };

  if (year) {
    matchStage.date = {
      $gte: new Date(`${year}-01-01`),
      $lte: new Date(`${year}-12-31`),
    };
  }

  const result = await Record.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          year: { $year: "$date" },
          month: { $month: "$date" },
          type: "$type",
        },
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  // Format into a readable structure
  const trends = {};
  result.forEach((item) => {
    const key = `${item._id.year}-${String(item._id.month).padStart(2, "0")}`;
    if (!trends[key]) trends[key] = { income: 0, expense: 0 };
    trends[key][item._id.type] = item.total;
  });

  return trends;
};

// Weekly trends — last 7 days grouped by day
const getWeeklyTrends = async () => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const result = await Record.aggregate([
    { $match: { isDeleted: false, date: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          type: "$type",
        },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { "_id.date": 1 } },
  ]);

  const trends = {};
  result.forEach((item) => {
    const key = item._id.date;
    if (!trends[key]) trends[key] = { income: 0, expense: 0 };
    trends[key][item._id.type] = item.total;
  });

  return trends;
};

module.exports = { getSummary, getCategoryWiseTotals, getRecentActivity, getMonthlyTrends, getWeeklyTrends };
