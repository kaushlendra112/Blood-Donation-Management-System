const express = require("express");
const cors = require("cors");

const inventoryRoutes = require("./routes/inventory.routes");
const donorRoutes = require("./routes/donor.routes");
const requestRoutes = require("./routes/request.routes");
const loginRoutes = require("./routes/login.routes");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/inventory", inventoryRoutes);
app.use("/donors", donorRoutes);
app.use("/requests", requestRoutes);
app.use("/donor", donorRoutes);
app.use("/blood", requestRoutes);
app.use("/login", loginRoutes);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});