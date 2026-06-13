"use strict";
const jwt = require("jsonwebtoken");

// Xác thực JWT: gắn req.user = { idnguoidung, role, ten }
const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Bạn cần đăng nhập." });
  }

  jwt.verify(
    token,
    process.env.JWT_SECRET || "your_jwt_secret",
    (err, decoded) => {
      if (err) {
        return res
          .status(401)
          .json({ error: "Phiên đăng nhập hết hạn, vui lòng đăng nhập lại." });
      }
      req.user = decoded;
      next();
    }
  );
};

// Chỉ cho phép Admin
const requireAdmin = (req, res, next) => {
  requireAuth(req, res, () => {
    if (req.user.role !== "Admin") {
      return res
        .status(403)
        .json({ error: "Bạn không có quyền thực hiện thao tác này." });
    }
    next();
  });
};

module.exports = { requireAuth, requireAdmin };
