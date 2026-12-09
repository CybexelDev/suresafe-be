const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Brand",
      default: null,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    inStock: {
  type: Boolean,
  default: true,
},

    priceWithoutGst: {
      type: Number,
      required: true,
      min: 0,
    },

    gstPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    priceWithGst: {
      type: Number,
      required: true,
      min: 0,
    },

    isNumbers: [
      {
        type: String,
        trim: true,
      },
    ],
sku: {
  type: String,
  required: true,
  unique: true,
  trim: true,
},

availability: {
  type: String,
  enum: ["In Stock", "Bulk Order Only", "Ready to Dispatch"],
  default: "In Stock",
},

productTypes: [
  {
    type: String,
    enum: ["ISI Certified", "EN Certified", "Heavy Duty"],
  },
],
stock: {
  type: Number,
  required: true,
  min: 0,
  default: 0,
},
popularity: {
  type: Number,
  default: 0,
},
    specifications: [
      {
        key: {
          type: String,
          required: true,
          trim: true,
        },

        value: {
          type: String,
          required: true,
          trim: true,
        },
      },
    ],

    images: [
      {
        type: String,
      },
    ],
    featured: {
  type: Boolean,
  default: false,
},

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Automatically calculate price including GST
productSchema.pre("validate", function () {
  if (
    typeof this.priceWithoutGst === "number" &&
    typeof this.gstPercentage === "number"
  ) {
    this.priceWithGst = Number(
      (
        this.priceWithoutGst *
        (1 + this.gstPercentage / 100)
      ).toFixed(2)
    );
  }
});

productSchema.index({ category: 1 });
productSchema.index({ brand: 1 });
productSchema.index({ label: "text", description: "text" });

module.exports = mongoose.model("Product", productSchema);