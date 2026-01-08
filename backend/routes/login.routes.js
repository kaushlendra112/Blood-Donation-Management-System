const express = require("express");
const db = require("../db");

const router = express.Router();

router.post("/user", (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const query = "SELECT * FROM user WHERE name = ? AND email = ?";

  db.query(query, [name, email], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: "Invalid user credentials" });
    }

    res.json({
      success: true,
      message: "User logged in successfully",
      user: results[0]
    });
  });
});

router.post("/admin", (req, res) => {
  const { name, password } = req.body;

  if (!name || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const query = "SELECT * FROM admin WHERE name = ? AND password = ?";

  db.query(query, [name, password], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    res.json({
      success: true,
      message: "Admin logged in successfully",
      admin: results[0]
    });
  });
});

module.exports = router;
