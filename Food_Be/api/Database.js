"use strict";
// ============================================================================
// Database.js — KẾT NỐI MySQL
// ----------------------------------------------------------------------------
// Toàn bộ Controller đều `require("../Database")` và dùng chung POOL này.
//
// VÌ SAO DÙNG POOL (nhiều kết nối) THAY VÌ 1 KẾT NỐI?
//   - Transaction gắn với TỪNG kết nối. Nếu cả server dùng chung 1 kết nối thì
//     câu SQL của khách khác sẽ lọt vào giữa transaction đang chạy.
//   - Kết nối bị rớt thì pool tự mở kết nối mới, không phải khởi động lại server.
//
// db.query / db.execute dạng callback vẫn dùng như trước. Riêng các thao tác
// cần "được hết hoặc không gì cả" thì dùng db.withTransaction(...).
// ============================================================================
require("dotenv").config();
const mysql = require("mysql2");

const db = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "FoodStore",
  connectionLimit: 10,
});

// Chạy `work(conn)` trong 1 transaction: xong thì COMMIT, có lỗi thì ROLLBACK.
db.withTransaction = async (work) => {
  const conn = await db.promise().getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback().catch(() => {});
    throw error;
  } finally {
    conn.release(); // luôn trả kết nối về pool
  }
};

// Cột DonHangChiTiet.idsp (để trừ kho theo mã món) được thêm sau khi dự án đã có
// dữ liệu. Database cũ chưa có cột thì tự thêm một lần lúc khởi động, đồng thời
// điền idsp cho các đơn cũ dựa vào tên món.
const ensureOrderDetailProductId = async () => {
  const conn = db.promise();
  const [columns] = await conn.query(
    "SHOW COLUMNS FROM DonHangChiTiet LIKE 'idsp'"
  );
  if (columns.length > 0) return;

  await conn.query(
    `ALTER TABLE DonHangChiTiet
       ADD COLUMN idsp INT DEFAULT NULL,
       ADD CONSTRAINT fk_chitietdh_sanpham FOREIGN KEY (idsp)
         REFERENCES SanPham (idsp) ON DELETE SET NULL ON UPDATE CASCADE`
  );
  // Tên trong đơn cũ có dạng "Trà Sữa Matcha" hoặc "Trà Sữa Matcha (Size L, ...)"
  await conn.query(
    `UPDATE DonHangChiTiet ct
       JOIN SanPham sp
         ON ct.tensanpham = sp.tensp
         OR LEFT(ct.tensanpham, CHAR_LENGTH(sp.tensp) + 2) = CONCAT(sp.tensp, ' (')
        SET ct.idsp = sp.idsp`
  );
  console.log("✅ Đã thêm cột idsp vào bảng DonHangChiTiet");
};

db.promise()
  .query("SELECT 1")
  .then(() => {
    console.log(`✅ Đã kết nối MySQL - Database: ${process.env.DB_NAME}`);
    return ensureOrderDetailProductId();
  })
  .catch((error) => {
    console.error("❌ Lỗi kết nối hoặc cập nhật MySQL:", error.message);
    process.exit(1); // Dừng server nếu không dùng được DB
  });

module.exports = db;
