const express = require("express");
const router = express.Router();

const {
  createEnquiry,
  getAllEnquiries,
  getEnquiryById,
  updateEnquiryStatus,
  deleteEnquiry,
} = require("../controllers/enquiryController");

const authMiddleware = require("../middleware/authMiddleware");

// Public Route - No Login Required
router.post("/", createEnquiry);

// Admin Protected Routes
router.get("/", authMiddleware, getAllEnquiries);
router.get("/:id", authMiddleware, getEnquiryById);
router.put("/:id/status", authMiddleware, updateEnquiryStatus);
router.delete("/:id", authMiddleware, deleteEnquiry);

module.exports = router;