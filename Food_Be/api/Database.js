// ============================================================================
// Database.js — LỚP KẾT NỐI CƠ SỞ DỮ LIỆU (MySQL)
// ----------------------------------------------------------------------------
// Toàn bộ Controller đều `require("../Database")` và dùng chung ĐÚNG 1 kết nối
// này (singleton nhờ cơ chế cache module của Node.js).
//
// ⚠️ ĐIỂM CẦN LƯU Ý KHI BẢO VỆ ĐỒ ÁN:
//   - Dùng createConnection (1 kết nối duy nhất), KHÔNG phải createPool.
//     => Nếu kết nối rớt (MySQL restart / timeout 8 tiếng) thì server phải khởi
//        động lại. Cải tiến: mysql.createPool({ connectionLimit: 10 }).
//   - API kiểu callback (db.query(sql, params, callback)), KHÔNG phải promise.
//     Vì vậy trong controller phải lồng callback nhiều tầng ("callback hell").
//   - Mọi truy vấn đều dùng dấu ? (prepared statement) => chống SQL Injection.
// ============================================================================

"use strict";
require("dotenv").config();
const mysql = require("mysql2");

// Kết nối MySQL, thông tin lấy từ .env (không hard-code mật khẩu vào source)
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
