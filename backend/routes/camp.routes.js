const express = require("express");
const db = require("../db");

const router = express.Router();

/* GET all camps */
router.get("/", (req, res) => {
    db.query("SELECT * FROM donation_camps ORDER BY camp_date ASC", (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result.rows);
    });
});

/* CREATE a camp */
router.post("/", (req, res) => {
    const { name, location, camp_date, time_start, time_end, organizer, contact, status } = req.body;
    const query = `INSERT INTO donation_camps (name, location, camp_date, time_start, time_end, organizer, contact, status)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`;

    db.query(query, [name, location, camp_date, time_start || null, time_end || null, organizer || null, contact || null, status || 'Upcoming'], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Camp created successfully" });
    });
});

/* UPDATE a camp */
router.put("/:id", (req, res) => {
    const { id } = req.params;
    const { name, location, camp_date, time_start, time_end, organizer, contact, status } = req.body;
    const query = `UPDATE donation_camps SET name=$1, location=$2, camp_date=$3, time_start=$4, time_end=$5, organizer=$6, contact=$7, status=$8 WHERE id=$9`;

    db.query(query, [name, location, camp_date, time_start, time_end, organizer, contact, status, id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Camp updated successfully" });
    });
});

/* DELETE a camp */
router.delete("/:id", (req, res) => {
    const { id } = req.params;
    db.query("DELETE FROM donation_camps WHERE id = $1", [id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Camp deleted successfully" });
    });
});

module.exports = router;
