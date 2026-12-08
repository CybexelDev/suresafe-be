
const Testimonial = require("../models/Testimonials")
const mongoose = require("mongoose");

// Generate Initials Automatically
const generateInitials = (name) => {
  return name
    .trim()
    .split(/\s+/)
    .map((word) => word[0].toUpperCase())
    .slice(0, 2)
    .join("");
};

// Create Testimonial
const createTestimonial = async (req, res) => {
  try {
    const {
      customerName,
      designation,
      company,
      review,
      rating,
    } = req.body;

    if (
      !customerName?.trim() ||
      !designation?.trim() ||
      !company?.trim() ||
      !review?.trim() ||
      rating === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be an integer between 1 and 5",
      });
    }

    const initials = generateInitials(customerName);

    const testimonial = await Testimonial.create({
      customerName,
      designation,
      company,
      review,
      rating,
      initials,
    });

    return res.status(201).json({
      success: true,
      message: "Testimonial created successfully",
      testimonial,
    });
  } catch (error) {
    console.error("Create Testimonial Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create testimonial",
    });
  }
};

// Get All Testimonials (Admin)
const getAllTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: testimonials.length,
      testimonials,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch testimonials",
    });
  }
};

// Get Active Testimonials (Public)
const getActiveTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.find({
      isActive: true,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: testimonials.length,
      testimonials,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch testimonials",
    });
  }
};

// Get Testimonial By ID
const getTestimonialById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimonial ID",
      });
    }

    const testimonial = await Testimonial.findById(id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    return res.status(200).json({
      success: true,
      testimonial,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch testimonial",
    });
  }
};

// Update Testimonial
const updateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimonial ID",
      });
    }

    const allowedFields = [
      "customerName",
      "designation",
      "company",
      "review",
      "rating",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      updates.rating !== undefined &&
      (!Number.isInteger(updates.rating) ||
        updates.rating < 1 ||
        updates.rating > 5)
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be an integer between 1 and 5",
      });
    }

    for (const field of [
      "customerName",
      "designation",
      "company",
      "review",
    ]) {
      if (
        updates[field] !== undefined &&
        (typeof updates[field] !== "string" ||
          !updates[field].trim())
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} cannot be empty`,
        });
      }
    }

    // Automatically regenerate initials if customer name changes
    if (updates.customerName) {
      updates.initials = generateInitials(updates.customerName);
    }

    const testimonial = await Testimonial.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Testimonial updated successfully",
      testimonial,
    });
  } catch (error) {
    console.error("Update Testimonial Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update testimonial",
    });
  }
};

// Delete Testimonial
const deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimonial ID",
      });
    }

    const testimonial = await Testimonial.findByIdAndDelete(id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Testimonial deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete testimonial",
    });
  }
};

module.exports = {
  createTestimonial,
  getAllTestimonials,
  getActiveTestimonials,
  getTestimonialById,
  updateTestimonial,
  deleteTestimonial,
};
