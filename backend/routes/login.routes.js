const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "your_strong_secret_key_here";

// ============ USER REGISTER ============
router.post("/register", async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required" });
  }

  try {
    // Check if email already exists
    db.query("SELECT id FROM \"user\" WHERE email = $1", [email], async (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Database error" });
      }

      if (results.rows.length > 0) {
        return res.status(409).json({ message: "Email already registered" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      const query = "INSERT INTO \"user\" (name, email, password, phone) VALUES ($1, $2, $3, $4) RETURNING id";
      db.query(query, [name, email, hashedPassword, phone || null], (err2, result) => {
        if (err2) {
          console.error(err2);
          return res.status(500).json({ message: "Database error" });
        }

        const newUserId = result.rows[0].id;

        const token = jwt.sign(
          { id: newUserId, name, email, role: "user" },
          JWT_SECRET,
          { expiresIn: "24h" }
        );

        res.json({
          success: true,
          message: "Registration successful",
          token,
          user: { id: newUserId, name, email, phone }
        });
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ============ USER LOGIN ============
router.post("/user", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const query = "SELECT * FROM \"user\" WHERE email = $1";

  db.query(query, [email], async (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }

    if (results.rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = results.rows[0];

    // Check password — support both bcrypt hashed and plain text (for legacy data)
    let isMatch = false;
    try {
      isMatch = await bcrypt.compare(password, user.password);
    } catch (e) {
      // If bcrypt fails (unhashed legacy password), compare plain text
      isMatch = password === user.password;
    }

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: "user" },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({
      success: true,
      message: "User logged in successfully",
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone }
    });
  });
});

// ============ ADMIN LOGIN ============
router.post("/admin", (req, res) => {
  const { name, password } = req.body;

  if (!name || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const query = "SELECT * FROM admin WHERE name = $1 AND password = $2";

  db.query(query, [name, password], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }

    if (results.rows.length === 0) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    const admin = results.rows[0];
    const token = jwt.sign(
      { id: admin.id, name: admin.name, role: "admin" },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({
      success: true,
      message: "Admin logged in successfully",
      token,
      admin: { id: admin.id, name: admin.name }
    });
  });
});

module.exports = router;
