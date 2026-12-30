// ============================================================================
// pagination.js — PHÂN TRANG Ở SERVER, dùng chung cho sản phẩm và đơn hàng
// ----------------------------------------------------------------------------
// Client gửi ?page=2&limit=12. Server đếm tổng số dòng khớp bộ lọc, rồi chỉ đọc
// đúng 1 trang bằng LIMIT/OFFSET. Lọc cũng phải làm trong SQL (trước khi cắt
// trang), nếu không sẽ chỉ tìm được trong trang đang xem.
// ============================================================================

const MAX_LIMIT = 50; // chặn client xin limit=1000000

const toPositiveInt = (value, fallback) => {
  const number = Number.parseInt(value, 10);
  return number > 0 ? number : fallback;
};

// from:  "SanPham sp JOIN ..."     (không lấy từ client)
// where: { sql: "a = ? AND ...", params: [...] }
const queryPage = async (conn, { select, from, where, orderBy }, query, defaultLimit) => {
  const limit = Math.min(toPositiveInt(query.limit, defaultLimit), MAX_LIMIT);
  const [[{ total }]] = await conn.query(
    `SELECT COUNT(*) AS total FROM ${from} WHERE ${where.sql}`,
    where.params
  );
  const totalPages = Math.max(1, Math.ceil(total / limit));
  // Vượt trang cuối (vd: vừa xóa dòng cuối của trang) thì lùi về trang cuối
  const page = Math.min(toPositiveInt(query.page, 1), totalPages);
  const [items] = await conn.query(
    `SELECT ${select} FROM ${from} WHERE ${where.sql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    [...where.params, limit, (page - 1) * limit]
  );
  return { items, total, page, totalPages };
};

// Từ khóa cho LIKE; % và _ do người dùng gõ được hiểu là ký tự thường
const likePattern = (text) =>
  `%${String(text).trim().replace(/[\\%_]/g, "\\$&")}%`;

module.exports = { queryPage, likePattern };
