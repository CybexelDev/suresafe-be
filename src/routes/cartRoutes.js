const express = require("express");
const router = express.Router();

const {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require("../controllers/cartController");

// Guest Cart Routes
router.post("/:guestId/items", addToCart);

router.get("/:guestId", getCart);

router.put("/:guestId/items/:productId", updateCartItem);

router.delete("/:guestId/items/:productId", removeCartItem);

router.delete("/:guestId", clearCart);

module.exports = router;