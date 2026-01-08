const express = require("express");
const db = require("../db");

const router = express.Router();

/* GET inventory */
router.get("/", (req, res) => {
  db.query("SELECT * FROM inventory", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

/* UPDATE inventory units */
router.put("/:bloodGroup", (req, res) => {
  const { bloodGroup } = req.params;
  const { units } = req.body;

  const sql = `
    UPDATE inventory
    SET units = units + ?
    WHERE blood_group = ?
  `;

  db.query(sql, [units, bloodGroup], err => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Inventory Updated" });
  });
});

module.exports = router;
