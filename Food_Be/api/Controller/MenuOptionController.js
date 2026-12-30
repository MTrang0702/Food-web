// ============================================================================
// MenuOptionController.js — BẢNG GIÁ SIZE & TOPPING
// ----------------------------------------------------------------------------
// Giá nằm ở 2 bảng Size và Topping (cột ten, gia). Trang chi tiết món đọc bảng
// này để hiển thị, postOrder cũng đọc chính bảng này để tính tiền -> admin sửa
// một nơi là cả hệ thống đổi theo.
// Hai bảng cùng cấu trúc nên dùng chung một bộ hàm thêm/sửa/xóa.
// ============================================================================

const db = require("../Database");

const loadMenuOptions = async () => {
  const [[sizes], [toppings]] = await Promise.all([
    db.promise().query("SELECT id, ten, gia FROM Size ORDER BY gia, id"),
    db.promise().query("SELECT id, ten, gia FROM Topping ORDER BY id"),
  ]);
  const withNumberPrice = (rows) =>
    rows.map((row) => ({ ...row, gia: Number(row.gia) }));
  return { sizes: withNumberPrice(sizes), toppings: withNumberPrice(toppings) };
};

// Trả { field, error } để form hiển thị lỗi đúng dưới ô bị sai
const validateOption = ({ ten, gia }) => {
  if (typeof ten !== "string" || !ten.trim()) {
    return { field: "ten", error: "Vui lòng nhập tên." };
  }
  if (ten.trim().length > 50) {
    return { field: "ten", error: "Tên dài tối đa 50 ký tự." };
  }
  if (!Number.isInteger(gia) || gia < 0 || gia > 1000000) {
    return { field: "gia", error: "Giá phải là số nguyên từ 0 đến 1.000.000." };
  }
  return null;
};

const sendError = (res, error) => {
  if (error.code === "ER_DUP_ENTRY") {
    return res.status(400).json({ field: "ten", error: "Tên này đã có." });
  }
  console.error("Error saving menu option:", error);
  return res.status(500).json({ error: "Đã xảy ra lỗi, vui lòng thử lại." });
};

// `table` là hằng số trong router.js, không lấy từ request
const crudFor = (table) => ({
  create: async (req, res) => {
    const invalid = validateOption(req.body);
    if (invalid) return res.status(400).json(invalid);
    try {
      const [result] = await db
        .promise()
        .query("INSERT INTO ?? (ten, gia) VALUES (?, ?)", [
          table,
          req.body.ten.trim(),
          req.body.gia,
        ]);
      res.status(201).json({ id: result.insertId });
    } catch (error) {
      sendError(res, error);
    }
  },

  update: async (req, res) => {
    const invalid = validateOption(req.body);
    if (invalid) return res.status(400).json(invalid);
    try {
      const [result] = await db
        .promise()
        .query("UPDATE ?? SET ten = ?, gia = ? WHERE id = ?", [
          table,
          req.body.ten.trim(),
          req.body.gia,
          req.params.id,
        ]);
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Không tìm thấy mục này." });
      }
      res.status(200).json({ message: "Cập nhật thành công" });
    } catch (error) {
      sendError(res, error);
    }
  },

  remove: async (req, res) => {
    try {
      // Món nào cũng phải chọn size nên bảng Size không được trống
      if (table === "Size") {
        const [[{ total }]] = await db
          .promise()
          .query("SELECT COUNT(*) AS total FROM Size");
        if (total <= 1) {
          return res.status(400).json({ error: "Phải còn ít nhất một size." });
        }
      }
      await db.promise().query("DELETE FROM ?? WHERE id = ?", [table, req.params.id]);
      res.status(200).json({ message: "Xóa thành công" });
    } catch (error) {
      sendError(res, error);
    }
  },
});

const getMenuOptions = async (req, res) => {
  try {
    res.status(200).json(await loadMenuOptions());
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { loadMenuOptions, getMenuOptions, crudFor };
