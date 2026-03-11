const express = require("express");
const db = require("../db");

const router = express.Router();

/* GET all blood requests */
router.get("/", (req, res) => {
  db.query("SELECT * FROM requests ORDER BY created_at DESC", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result.rows);
  });
});

/* GET requests by user_id */
router.get("/my/:userId", (req, res) => {
  const { userId } = req.params;
  db.query("SELECT * FROM requests WHERE user_id = $1 ORDER BY created_at DESC", [userId], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result.rows);
  });
});

/* CREATE a new blood request */
router.post("/request", (req, res) => {
  const { patientName, bloodGroup, hospital, city, contact, units, urgency, userId } = req.body;
  const query = `INSERT INTO requests (user_id, patient_name, blood_group, units, city, contact, hospital_name, urgency, status)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Pending')`;

  db.query(query, [userId || null, patientName, bloodGroup, units, city, contact, hospital, urgency || 'Normal'], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Blood request submitted successfully" });
  });
});

/* APPROVE request */
router.put("/:id/approve", (req, res) => {
  const { id } = req.params;

  db.query("UPDATE requests SET status='Approved' WHERE id=$1", [id], (err) => {
    if (err) return res.status(500).json(err);

    // Reduce inventory
    const sql = `
      UPDATE inventory
      SET units = units - (SELECT units FROM requests WHERE id = $1)
      WHERE blood_group = (SELECT blood_group FROM requests WHERE id = $1)
    `;

    db.query(sql, [id], (err2) => {
      if (err2) return res.status(500).json(err2);
      res.json({ message: "Request approved" });
    });
  });
});

/* REJECT request */
router.put("/:id/reject", (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  const query = "UPDATE requests SET status='Rejected', reject_reason=$1 WHERE id=$2";
  db.query(query, [reason || "Insufficient stock", id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Request rejected" });
  });
});

module.exports = router;