const express = require("express");
const router = express.Router();

const {
  createTestimonial,
  getAllTestimonials,
  getTestimonialById,
  updateTestimonial,
  deleteTestimonial,
  getActiveTestimonials
} = require("../controllers/testimonialController");

const authMiddleware = require("../middleware/authMiddleware");

// Public
router.get("/", getAllTestimonials);
router.get("/all", getActiveTestimonials);


// Admin
router.post("/", authMiddleware, createTestimonial);
router.get("/:id", authMiddleware, getTestimonialById);
router.put("/:id", authMiddleware, updateTestimonial);
router.delete("/:id", authMiddleware, deleteTestimonial);

module.exports = router;