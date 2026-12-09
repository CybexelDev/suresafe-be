const Product = require("../models/Product");
const Category = require("../models/Category");
const Brand = require("../models/Brand");
const mongoose = require("mongoose");

// Create Product
const createProduct = async (req, res) => {
  try {
    const {
      label,
      category,
      brand,
      description,
      inStock,
      featured,
      priceWithoutGst,
      gstPercentage,
      isNumbers,
      specifications,
      images,
      sku,
availability,
productTypes,
stock,
popularity,
    } = req.body;

    if (
      !label?.trim() ||
      !category ||
      priceWithoutGst === undefined ||
      gstPercentage === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Label, category, price without GST and GST percentage are required",
      });
    }

    if (!mongoose.isValidObjectId(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const categoryExists = await Category.findById(category);

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    if (brand) {
      if (!mongoose.isValidObjectId(brand)) {
        return res.status(400).json({
          success: false,
          message: "Invalid brand ID",
        });
      }

      const brandExists = await Brand.findById(brand);

      if (!brandExists) {
        return res.status(404).json({
          success: false,
          message: "Brand not found",
        });
      }
    }

    const product = await Product.create({
      featured,
      label,
      category,
      brand: brand || null,
      description,
      inStock,
      priceWithoutGst,
      gstPercentage,
      isNumbers,
      specifications,
      images,
      sku,
availability,
productTypes,
stock,
popularity,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Create Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create product",
    });
  }
};


// Get Product Filter Options
const getProductFilterOptions = async (req, res) => {
  try {
    const availability = [
      "In Stock",
      "Bulk Order Only",
      "Ready to Dispatch",
    ];

    const productTypes = [
      "ISI Certified",
      "EN Certified",
      "Heavy Duty",
    ];

    return res.status(200).json({
      success: true,
      availability,
      productTypes,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch filter options",
    });
  }
};
// Get All Products
const getAllProducts = async (req, res) => {
  try {
    const {
      category,
      brand,
      availability,
      productType,
      search,
      sort = "popularity",
    } = req.query;

    // Build Filter Query
    const filter = {
      isActive: true,
    };

    // Category Filter
    if (category) {
      filter.category = category;
    }

    // Brand Filter
    if (brand) {
      filter.brand = brand;
    }

    // Availability Filter
    if (availability) {
      filter.availability = availability;
    }

    // Product Type Filter
    if (productType) {
      filter.productTypes = productType;
    }

    // Search by Product Name or SKU
    if (search) {
      filter.$or = [
        { label: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
      ];
    }

    // Sorting
    let sortOption = {};

    switch (sort) {
      case "price-low":
        sortOption = { priceWithGst: 1 };
        break;

      case "price-high":
        sortOption = { priceWithGst: -1 };
        break;

      case "popularity":
      default:
        sortOption = { popularity: -1, createdAt: -1 };
        break;
    }

    // Fetch All Matching Products
    const products = await Product.find(filter)
      .populate("category", "name")
      .populate("brand", "name")
      .sort(sortOption);

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Get All Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

// Get Product By ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id)
      .populate("category", "name")
      .populate("brand", "name");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
};

// Update Product
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const allowedFields = [
      "label",
      "category",
      "brand",
      "description",
        "featured",

      "inStock",
      "priceWithoutGst",
      "gstPercentage",
      "isNumbers",
      "specifications",
      "images",
      "isActive",
      "sku",
"availability",
"productTypes",
"stock",
"popularity",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    if (!product.label?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Product label is required",
      });
    }

    if (!mongoose.isValidObjectId(product.category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const categoryExists = await Category.findById(product.category);

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    if (product.brand) {
      if (!mongoose.isValidObjectId(product.brand)) {
        return res.status(400).json({
          success: false,
          message: "Invalid brand ID",
        });
      }

      const brandExists = await Brand.findById(product.brand);

      if (!brandExists) {
        return res.status(404).json({
          success: false,
          message: "Brand not found",
        });
      }
    }

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update Product Error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

// Delete Product
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await product.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};

const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
      featured: true,
    })
      .populate("category", "name")
      .populate("brand", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Get Featured Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch featured products",
    });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductFilterOptions,
  getFeaturedProducts
};
