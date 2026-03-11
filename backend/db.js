require("dotenv").config();
const { Pool } = require("pg");

const poolConfig = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD ? String(process.env.DB_PASSWORD) : "password",
    database: process.env.DB_NAME || "blooddonationmanagement",
    port: process.env.DB_PORT || 5432,
  };

// Neon DB requires SSL
poolConfig.ssl = { rejectUnauthorized: false };

const db = new Pool(poolConfig);

db.connect((err, client, release) => {
  if (err) {
    console.error("Neon DB Connection Failed:", err);
  } else {
    console.log("Neon DB (PostgreSQL) Connected");
    release(); // Release the client back to the pool
  }
});

module.exports = db;
