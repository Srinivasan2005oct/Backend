const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ success: false, message: "No token provided" });

  try {
    const decoded = jwt.verify(token, req.SECRET_KEY);
    req.userId = decoded.id;
    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: "Invalid token" });
  }
};

// Get user's wishlist
router.get("/", verifyToken, async (req, res) => {
  const db = req.db;
  try {
    const [results] = await db.query(
      `SELECT w.id, w.product_id, c.title as product_name, c.img as product_image, c.category as product_category
       FROM wishlist w
       JOIN collections c ON w.product_id = c.id
       WHERE w.user_id = ?`,
      [req.userId]
    );
    res.json({ success: true, wishlist: results });
  } catch (err) {
    console.error("Error fetching wishlist:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Add item to wishlist
router.post("/add", verifyToken, async (req, res) => {
  const db = req.db;
  const { productId } = req.body;

  if (!productId) return res.status(400).json({ success: false, message: "Product ID required" });

  try {
    // Check if already in wishlist
    const [existing] = await db.query(
      "SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?",
      [req.userId, productId]
    );
    if (existing.length > 0) {
      return res.json({ success: false, message: "Item already in wishlist" });
    }

    await db.query(
      "INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)",
      [req.userId, productId]
    );
    res.json({ success: true, message: "Added to wishlist" });
  } catch (err) {
    console.error("Error adding to wishlist:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Remove item from wishlist
router.delete("/remove/:productId", verifyToken, async (req, res) => {
  const db = req.db;
  const { productId } = req.params;

  try {
    const [result] = await db.query(
      "DELETE FROM wishlist WHERE user_id = ? AND product_id = ?",
      [req.userId, productId]
    );
    if (result.affectedRows === 0) {
      return res.json({ success: false, message: "Item not found in wishlist" });
    }
    res.json({ success: true, message: "Removed from wishlist" });
  } catch (err) {
    console.error("Error removing from wishlist:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
