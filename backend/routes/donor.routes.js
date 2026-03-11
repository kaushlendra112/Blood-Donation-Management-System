const express = require("express");
const db = require("../db");

const router = express.Router();

/* GET all donors */
router.get("/", (req, res) => {
  db.query("SELECT * FROM donors ORDER BY registered_at DESC", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result.rows);
  });
});

/* SEARCH donors by blood_group and/or city */
router.get("/search", (req, res) => {
  const { blood_group, city } = req.query;
  let query = "SELECT * FROM donors WHERE 1=1";
  const params = [];

  if (blood_group && blood_group !== "all") {
    params.push(blood_group);
    query += ` AND blood_group = $${params.length}`;
  }
  if (city) {
    params.push(`%${city}%`);
    query += ` AND city ILIKE $${params.length}`; // ILIKE for case insensitive search in PG
  }

  query += " ORDER BY registered_at DESC";

  db.query(query, params, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result.rows);
  });
});

/* REGISTER a new donor */
router.post("/register", (req, res) => {
  const { name, age, bloodGroup, contact, city } = req.body;
  const query = "INSERT INTO donors (name, age, blood_group, contact, city) VALUES ($1, $2, $3, $4, $5)";

  db.query(query, [name, age, bloodGroup, contact, city], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Donor registered successfully" });
  });
});

/* DELETE a donor */
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM donors WHERE id = $1", [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Donor removed successfully" });
  });
});

module.exports = router;
