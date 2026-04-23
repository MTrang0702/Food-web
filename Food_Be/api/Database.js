"use strict";
require("dotenv").config();
const mysql = require("mysql2");

// Kết nối MySQL lấy thông tin từ .env
const db = mysql.createConnection({
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "FoodStore",
});

db.connect((error) => {
  if (error) {
    console.error("❌ Lỗi kết nối MySQL:", error.message);
    process.exit(1); // Dừng server nếu không kết nối được DB
  } else {
    console.log(`✅ Đã kết nối MySQL - Database: ${process.env.DB_NAME}`);
  }
});

module.exports = db;
