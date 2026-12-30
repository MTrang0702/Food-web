// ============================================================================
// schema.js — TỰ NÂNG CẤP DATABASE KHI KHỞI ĐỘNG SERVER
// ----------------------------------------------------------------------------
// Database cũ (tạo từ database.sql hoặc database_full_export.sql) có thể thiếu
// các cột/bảng thêm về sau. Mỗi bước đều kiểm tra trước, đã có thì bỏ qua, nên
// chạy lại bao nhiêu lần cũng an toàn và không đụng tới dữ liệu admin đã sửa.
// ============================================================================

const hasColumn = async (conn, table, column) => {
  const [rows] = await conn.query("SHOW COLUMNS FROM ?? LIKE ?", [table, column]);
  return rows.length > 0;
};

// DonHangChiTiet.idsp: để trừ kho theo mã món thay vì theo tên.
const addOrderDetailProductId = async (conn) => {
  if (await hasColumn(conn, "DonHangChiTiet", "idsp")) return;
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

// DonHang.da_tru_kho: đơn này đang giữ hàng trong kho hay chưa.
// Đơn cũ (đặt trước khi có tính năng giữ hàng) mang giá trị 0, nhờ vậy vẫn được
// trừ kho lúc giao và không bị cộng nhầm kho khi hủy.
const addOrderStockFlag = async (conn) => {
  if (await hasColumn(conn, "DonHang", "da_tru_kho")) return;
  await conn.query(
    "ALTER TABLE DonHang ADD COLUMN da_tru_kho TINYINT(1) NOT NULL DEFAULT 0"
  );
  // Đơn đã giao đi từ trước thì kho đã trừ rồi
  await conn.query(
    "UPDATE DonHang SET da_tru_kho = 1 WHERE trangthai IN ('Đang giao', 'Đã giao')"
  );
  console.log("✅ Đã thêm cột da_tru_kho vào bảng DonHang");
};

// Bảng giá Size, Topping. Chỉ nạp dữ liệu mẫu ở lần tạo bảng đầu tiên.
const createOptionTable = async (conn, table, rows) => {
  const [existing] = await conn.query("SHOW TABLES LIKE ?", [table]);
  if (existing.length > 0) return;
  await conn.query(
    `CREATE TABLE ?? (
       id  INT NOT NULL AUTO_INCREMENT,
       ten VARCHAR(50) NOT NULL,
       gia DECIMAL(12, 0) NOT NULL DEFAULT 0,
       PRIMARY KEY (id),
       UNIQUE KEY uq_ten (ten)
     ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    [table]
  );
  await conn.query("INSERT INTO ?? (ten, gia) VALUES ?", [table, rows]);
  console.log(`✅ Đã tạo bảng ${table}`);
};

const ensureSchema = async (conn) => {
  await addOrderDetailProductId(conn);
  await addOrderStockFlag(conn);
  await createOptionTable(conn, "Size", [
    ["S", 0],
    ["M", 6000],
    ["L", 10000],
  ]);
  await createOptionTable(conn, "Topping", [
    ["Trân châu đường đen", 8000],
    ["Thạch trái cây", 6000],
    ["Kem cheese", 10000],
    ["Sốt caramel", 5000],
    ["Kem tươi", 7000],
  ]);
};

module.exports = { ensureSchema };
