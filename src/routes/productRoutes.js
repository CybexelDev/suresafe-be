
const express = require("express");
const router = express.Router();

const {
  createProduct,
  getAllProducts,
  getProductFilterOptions,
  getProductById,
  updateProduct,
  deleteProduct,
  getFeaturedProducts
} = require("../controllers/productController");

const authMiddleware = require("../middleware/authMiddleware");

// Public Routes
router.get("/", getAllProducts);
router.get("/filter-options", getProductFilterOptions);
router.get("/featured", getFeaturedProducts);
router.get("/:id", getProductById);

// Admin Protected Routes
router.post("/", authMiddleware, createProduct);
router.put("/:id", authMiddleware, updateProduct);
router.delete("/:id", authMiddleware, deleteProduct);

module.exports = router;
