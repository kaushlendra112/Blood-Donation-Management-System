require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const inventoryRoutes = require("./routes/inventory.routes");
const donorRoutes = require("./routes/donor.routes");
const requestRoutes = require("./routes/request.routes");
const loginRoutes = require("./routes/login.routes");
const campRoutes = require("./routes/camp.routes");
const statsRoutes = require("./routes/stats.routes");

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend static files from parent directory
app.use(express.static(path.join(__dirname, "..")));

// API routes
app.use("/inventory", inventoryRoutes);
app.use("/donors", donorRoutes);
app.use("/donor", donorRoutes);
app.use("/requests", requestRoutes);
app.use("/blood", requestRoutes);
app.use("/login", loginRoutes);
app.use("/camps", campRoutes);
app.use("/stats", statsRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});