const express = require("express");
const router = express.Router();
const {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} = require("../controllers/recordController");
const { protect, authorize } = require("../middleware/auth");
const { validateRecord } = require("../middleware/validate");

/*
  Access Control for Records:
  - viewer  : NO access to records directly (dashboard only)
  - analyst : GET only (read records + details)
  - admin   : full CRUD
*/

// GET /api/records  — analyst + admin
router.get("/", protect, authorize("analyst", "admin"), getRecords);

// GET /api/records/:id  — analyst + admin
router.get("/:id", protect, authorize("analyst", "admin"), getRecordById);

// POST /api/records  — admin only
router.post("/", protect, authorize("admin"), validateRecord, createRecord);

// PUT /api/records/:id  — admin only
router.put("/:id", protect, authorize("admin"), updateRecord);

// DELETE /api/records/:id  — admin only (soft delete)
router.delete("/:id", protect, authorize("admin"), deleteRecord);

module.exports = router;
