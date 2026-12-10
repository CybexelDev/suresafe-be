const mongoose = require("mongoose");

const testimonialSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    designation: {
      type: String,
      required: true,
      trim: true,
    },

    company: {
      type: String,
      required: true,
      trim: true,
    },

    review: {
      type: String,
      required: true,
      trim: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
isActive: {
  type: Boolean,
  default: true,
},
    initials: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// Automatically generate initials from customer name
testimonialSchema.pre("validate", function () {
  if (this.customerName) {
    this.initials = this.customerName
      .trim()
      .split(/\s+/)
      .map((word) => word[0].toUpperCase())
      .slice(0, 2)
      .join("");
  }
});

module.exports = mongoose.model("Testimonial", testimonialSchema);