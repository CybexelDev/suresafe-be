const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
} = require("../controllers/dashboardControllers");

const authMiddleware = require("../middleware/authMiddleware");

// Admin protected dashboard API
router.get("/", authMiddleware, getDashboardStats);

module.exports = router;