const express = require("express");
const router = express.Router();

const {
  createTestimonial,
  getAllTestimonials,
  getTestimonialById,
  updateTestimonial,
  deleteTestimonial,
} = require("../controllers/testimonialController");

const authMiddleware = require("../middleware/authMiddleware");

// Public
router.get("/", getAllTestimonials);

// Admin
router.post("/", authMiddleware, createTestimonial);
router.get("/:id", authMiddleware, getTestimonialById);
router.put("/:id", authMiddleware, updateTestimonial);
router.delete("/:id", authMiddleware, deleteTestimonial);

module.exports = router;