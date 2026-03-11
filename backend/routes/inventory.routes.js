const express = require("express");
const db = require("../db");

const router = express.Router();

/* GET inventory */
router.get("/", (req, res) => {
  db.query("SELECT * FROM inventory", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result.rows);
  });
});

/* UPDATE inventory units */
router.put("/:bloodGroup", (req, res) => {
  const { bloodGroup } = req.params;
  const { units } = req.body;

  const sql = `
    UPDATE inventory
    SET units = units + $1
    WHERE blood_group = $2
  `;

  db.query(sql, [units, bloodGroup], err => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Inventory Updated" });
  });
});

module.exports = router;
