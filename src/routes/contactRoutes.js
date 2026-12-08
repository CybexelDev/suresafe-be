const express = require("express");
const router = express.Router();

const {
  createContact,
  getAllContacts,
  getContactById,
  updateContactStatus,
  deleteContact,
} = require("../controllers/contactControllers");

const authMiddleware = require("../middleware/authMiddleware");

// Public Route
router.post("/", createContact);

// Admin Protected Routes
router.get("/", authMiddleware, getAllContacts);
router.get("/:id", authMiddleware, getContactById);
router.put("/:id/status", authMiddleware, updateContactStatus);
router.delete("/:id", authMiddleware, deleteContact);

module.exports = router;