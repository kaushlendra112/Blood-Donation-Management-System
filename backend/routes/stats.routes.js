const express = require("express");
const db = require("../db");

const router = express.Router();

/* GET dashboard stats */
router.get("/", (req, res) => {
    const queries = {
        totalDonors: "SELECT COUNT(*) as count FROM donors",
        totalRequests: "SELECT COUNT(*) as count FROM requests",
        pendingRequests: "SELECT COUNT(*) as count FROM requests WHERE status='Pending'",
        approvedRequests: "SELECT COUNT(*) as count FROM requests WHERE status='Approved'",
        totalUnits: "SELECT SUM(units) as count FROM inventory",
        totalCamps: "SELECT COUNT(*) as count FROM donation_camps",
        upcomingCamps: "SELECT COUNT(*) as count FROM donation_camps WHERE status='Upcoming'"
    };

    const result = {};
    const keys = Object.keys(queries);
    let completed = 0;

    keys.forEach(key => {
        db.query(queries[key], (err, result_pg) => {
            if (err) {
                result[key] = 0;
            } else {
                result[key] = result_pg.rows[0].count ? parseInt(result_pg.rows[0].count, 10) : 0;
            }
            completed++;
            if (completed === keys.length) {
                res.json(result);
            }
        });
    });
});

module.exports = router;
