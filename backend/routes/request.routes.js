const express = require("express");
const db = require("../db");

const router = express.Router();

/* GET all blood requests */
router.get("/", (req, res) => {
  db.query("SELECT * FROM requests", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

/* APPROVE request */
router.put("/:id/approve", (req, res) => {
  const { id } = req.params;

  // 1. Approve request
  db.query(
    "UPDATE requests SET status='Approved' WHERE id=?",
    [id],
    err => {
      if (err) return res.status(500).json(err);

      // 2. Reduce inventory
      const sql = `
        UPDATE inventory i
        JOIN requests r ON i.blood_group = r.blood_group
        SET i.units = i.units - r.units
        WHERE r.id = ?
      `;

      db.query(sql, [id], err2 => {
        if (err2) return res.status(500).json(err2);
        res.json({ message: "Request Approved" });
      });
    }
  );
});

router.post("/request", (req, res) => {
  const { patientName, bloodGroup, hospital, city, contact, units } = req.body;
  const query = "INSERT INTO requests (patient_name, blood_group, units, city, contact, hospital_name, status) VALUES (?, ?, ?, ?, ?, ?, 'Pending')";  

  db.query(query, [patientName, bloodGroup, units, city, contact, hospital], err => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Request made successfully" });
  });
}); 

module.exports = router;