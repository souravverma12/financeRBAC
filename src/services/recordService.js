const Record = require("../models/Record");

/*
  Record Service — manages financial entries.
  
  Access assumptions:
  - Admin : can create, read, update, delete all records
  - Analyst: can read all records (no create/update/delete)
  - Viewer : no direct record access (dashboard summaries only)
  Note: Only admin token works for creating records. If you use analyst or viewer token you will get 403 Forbidden that's the access control working correctly.
*/

const createRecord = async (data, userId) => {
  const record = await Record.create({
    ...data,
    category: data.category.toLowerCase().trim(),
    createdBy: userId,
  });
  return record;
};

const getRecords = async ({ page = 1, limit = 10, type, category, startDate, endDate, search }) => {
  const query = { isDeleted: false };

  // Filters
  if (type) query.type = type;
  if (category) query.category = category.toLowerCase().trim();

  // Date range filter
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  // Search in notes or category
  if (search) {
    query.$or = [
      { notes: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;
  const [records, total] = await Promise.all([
    Record.find(query)
      .populate("createdBy", "name email role")
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Record.countDocuments(query),
  ]);

  return {
    records,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getRecordById = async (id) => {
  const record = await Record.findOne({ _id: id, isDeleted: false }).populate("createdBy", "name email role");
  if (!record) {
    const error = new Error("Record not found.");
    error.statusCode = 404;
    throw error;
  }
  return record;
};

const updateRecord = async (id, data) => {
  const record = await Record.findOne({ _id: id, isDeleted: false });
  if (!record) {
    const error = new Error("Record not found.");
    error.statusCode = 404;
    throw error;
  }

  const allowed = ["amount", "type", "category", "date", "notes"];
  allowed.forEach((field) => {
    if (data[field] !== undefined) {
      record[field] = field === "category" ? data[field].toLowerCase().trim() : data[field];
    }
  });

  await record.save();
  return record;
};

// Soft delete — keeps data history intact
const deleteRecord = async (id) => {
  const record = await Record.findOne({ _id: id, isDeleted: false });
  if (!record) {
    const error = new Error("Record not found.");
    error.statusCode = 404;
    throw error;
  }

  record.isDeleted = true;
  await record.save();

  return { message: "Record deleted successfully." };
};

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };
