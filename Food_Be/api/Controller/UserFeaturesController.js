"use strict";
const db = require("../Database");

module.exports = {
  // ===== Yêu thích (Favorites) =====
  getFavorites: (req, res) => {
    const { idnguoidung } = req.user;
    const query = `
      SELECT sp.*, t.type_name
      FROM Favorites f
      JOIN SanPham sp ON sp.idsp = f.idsp
      LEFT JOIN Type t ON t.idType = sp.idType
      WHERE f.idnguoidung = ?
      ORDER BY f.created_at DESC`;
    db.query(query, [idnguoidung], (err, results) => {
      if (err) {
        console.error("Lỗi lấy yêu thích:", err);
        return res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      }
      res.json(results);
    });
  },

  addFavorite: (req, res) => {
    const { idnguoidung } = req.user;
    const { idsp } = req.params;
    db.query(
      "INSERT IGNORE INTO Favorites (idnguoidung, idsp) VALUES (?, ?)",
      [idnguoidung, idsp],
      (err) => {
        if (err) {
          console.error("Lỗi thêm yêu thích:", err);
          return res.status(500).json({ error: "Không thêm được yêu thích" });
        }
        res.status(201).json({ message: "Đã thêm vào yêu thích" });
      }
    );
  },

  removeFavorite: (req, res) => {
    const { idnguoidung } = req.user;
    const { idsp } = req.params;
    db.query(
      "DELETE FROM Favorites WHERE idnguoidung = ? AND idsp = ?",
      [idnguoidung, idsp],
      (err) => {
        if (err) {
          console.error("Lỗi xóa yêu thích:", err);
          return res.status(500).json({ error: "Không xóa được yêu thích" });
        }
        res.json({ message: "Đã xóa khỏi yêu thích" });
      }
    );
  },

  // ===== Mã giảm giá (Voucher) =====
  validateVoucher: (req, res) => {
    const { code, tongtien } = req.body;
    if (!code) return res.status(400).json({ error: "Thiếu mã giảm giá" });

    db.query(
      "SELECT * FROM Voucher WHERE code = ? AND active = 1",
      [String(code).trim().toUpperCase()],
      (err, results) => {
        if (err) {
          console.error("Lỗi voucher:", err);
          return res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
        }
        if (results.length === 0) {
          return res
            .status(404)
            .json({ error: "Mã giảm giá không tồn tại hoặc đã bị khóa" });
        }

        const v = results[0];
        if (v.hethan && new Date(v.hethan) < new Date()) {
          return res.status(400).json({ error: "Mã giảm giá đã hết hạn" });
        }
        const total = Number(tongtien) || 0;
        if (total < Number(v.dontoithieu)) {
          return res.status(400).json({
            error: `Đơn hàng tối thiểu ${Number(v.dontoithieu).toLocaleString(
              "vi-VN"
            )}đ mới dùng được mã này`,
          });
        }

        let giam = Math.round((total * v.phantram) / 100);
        if (Number(v.giamtoida) > 0) {
          giam = Math.min(giam, Number(v.giamtoida));
        }

        res.json({
          code: v.code,
          mota: v.mota,
          phantram: v.phantram,
          giam,
          tongtienSauGiam: Math.max(0, total - giam),
        });
      }
    );
  },

  // ===== Bình luận / Đánh giá (BinhLuan) =====
  getComments: (req, res) => {
    const { idsp } = req.params;
    const query = `
      SELECT idbinhluan, idsp, idnguoidung, tennguoidung, noidung, sao, created_at
      FROM BinhLuan
      WHERE idsp = ?
      ORDER BY created_at DESC`;
    db.query(query, [idsp], (err, results) => {
      if (err) {
        console.error("Lỗi lấy bình luận:", err);
        return res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      }
      res.json(results);
    });
  },

  addComment: (req, res) => {
    const { idsp } = req.params;
    const { idnguoidung, ten } = req.user;
    const { noidung, sao } = req.body;

    if (!noidung || !noidung.trim()) {
      return res.status(400).json({ error: "Nội dung bình luận không được để trống" });
    }
    const rating = Math.min(5, Math.max(1, Number(sao) || 5));

    db.query(
      "INSERT INTO BinhLuan (idsp, idnguoidung, tennguoidung, noidung, sao) VALUES (?, ?, ?, ?, ?)",
      [idsp, idnguoidung, ten || "Khách", noidung.trim(), rating],
      (err, result) => {
        if (err) {
          console.error("Lỗi thêm bình luận:", err);
          return res.status(500).json({ error: "Không gửi được bình luận" });
        }
        res.status(201).json({
          idbinhluan: result.insertId,
          idsp: Number(idsp),
          idnguoidung,
          tennguoidung: ten || "Khách",
          noidung: noidung.trim(),
          sao: rating,
          created_at: new Date().toISOString(),
        });
      }
    );
  },

  deleteComment: (req, res) => {
    const { idbinhluan } = req.params;
    const { idnguoidung, role } = req.user;
    // User chỉ xóa được bình luận của chính mình; Admin xóa được tất cả
    const sql =
      role === "Admin"
        ? "DELETE FROM BinhLuan WHERE idbinhluan = ?"
        : "DELETE FROM BinhLuan WHERE idbinhluan = ? AND idnguoidung = ?";
    const params = role === "Admin" ? [idbinhluan] : [idbinhluan, idnguoidung];

    db.query(sql, params, (err, result) => {
      if (err) {
        console.error("Lỗi xóa bình luận:", err);
        return res.status(500).json({ error: "Không xóa được bình luận" });
      }
      if (result.affectedRows === 0) {
        return res
          .status(403)
          .json({ error: "Bạn không có quyền xóa bình luận này" });
      }
      res.json({ message: "Đã xóa bình luận" });
    });
  },
};
