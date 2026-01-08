const express = require("express");
const db = require("../db");

const router = express.Router();

/* GET all donors */
router.get("/", (req, res) => {
  db.query("SELECT * FROM donors", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

router.post("/register", (req, res) => {
  const { name, age, bloodGroup, contact, city } = req.body;
  const query = "INSERT INTO donors (name, age, blood_group, contact, city) VALUES (?, ?, ?, ?, ?)"; 

  db.query(query, [name, age, bloodGroup, contact, city], err => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Donor registered successfully" });
  });
});

module.exports = router;
