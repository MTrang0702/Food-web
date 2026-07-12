const util = require("util");
const db = require("../Database");
const { request } = require("http");
const { response } = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { resolve } = require("path");
const { rejects } = require("assert");

// Quy tắc mật khẩu (Mức A): >= 8 ký tự, có ít nhất 1 chữ và 1 số.
const PASSWORD_RULE_MESSAGE =
  "Mật khẩu phải có ít nhất 8 ký tự, bao gồm cả chữ và số.";
const isValidPassword = (pw) =>
  typeof pw === "string" &&
  pw.length >= 8 &&
  /[a-zA-Z]/.test(pw) &&
  /[0-9]/.test(pw);

module.exports = {
  // Login ---------
  Login: async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send("Email và mật khẩu là bắt buộc.");
    }

    db.query(
      "SELECT * FROM User WHERE email = ?",
      [email],
      async (err, results) => {
        if (err) return res.status(500).send("Lỗi server.");
        if (results.length === 0) {
          return res.status(400).send("Không tìm thấy người dùng.");
        }

        const user = results[0];
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
          return res.status(400).send("Mật khẩu không hợp lệ.");
        }

        const Name = user.ten;
        const role = user.role;

        const token = jwt.sign(
          { idnguoidung: user.idnguoidung, role: user.role, ten: user.ten },
          process.env.JWT_SECRET || "your_jwt_secret",
          { expiresIn: "7d" } // token sống dài; phiên thực tế do idle-timeout 1h ở FE quyết định
        );
        res
          .status(200)
          .json({ token, Name, role, idnguoidung: user.idnguoidung });
      }
    );
  },

  // Register endpoint
  register: (req, res) => {
    const { email, password, ten, role } = req.body;

    if (!email || !password || !ten) {
      return res.status(400).send("Email, password, and name are required.");
    }

    if (!isValidPassword(password)) {
      return res.status(400).send(PASSWORD_RULE_MESSAGE);
    }

    // Check if user already exists
    db.query(
      "SELECT * FROM User WHERE email = ?",
      [email],
      (err, existingUser) => {
        if (err) {
          console.error("Error checking existing user:", err);
          return res.status(500).send("Server error.");
        }

        if (existingUser.length > 0) {
          return res.status(400).send("Tài khoản đã được sử dụng.");
        }

        // Hash the password
        bcrypt.hash(password, 10, (err, hashedPassword) => {
          if (err) {
            console.error("Error hashing password:", err);
            return res.status(500).send("Server error.");
          }

          // Insert new user into database
          db.query(
            "INSERT INTO User (email, password, ten,role) VALUES (?, ?, ?, ?)",
            [email, hashedPassword, ten, role],
            (err, results) => {
              if (err) {
                console.error("Error inserting user:", err);
                return res.status(500).send("Server error.");
              }
              res.status(201).send("Registered successfully.");
            }
          );
        });
      }
    );
  },
  getProduct: (req, res) => {
    const query =
      "SELECT SanPham.*, Type.type_name FROM   SanPham INNER JOIN   Type ON  SanPham.idType = Type.idType";

    db.query(query, (err, results) => {
      if (err) {
        console.error("Lỗi truy vấn:", err);
        res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      } else {
        res.json(results);
      }
    });
  },

  getDetailProduct: (req, res) => {
    const { idsp } = req.query;
    const query = "SELECT * FROM SanPhamChiTiet WHERE idsp = ?";
    db.query(query, [idsp], (err, results) => {
      if (err) {
        console.error("Lỗi truy vấn:", err);
        res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      } else {
        res.json(results);
      }
    });
  },
  getTintuc: (req, res) => {
    const query = "SELECT * FROM TinTuc";

    db.query(query, (err, results) => {
      if (err) {
        console.error("Lỗi truy vấn:", err);
        res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      } else {
        res.json(results);
      }
    });
  },
  getType: (req, res) => {
    const query = "SELECT * FROM Type";

    db.query(query, (err, results) => {
      if (err) {
        console.error("Lỗi truy vấn:", err);
        res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      } else {
        res.json(results);
      }
    });
  },

  getProfile: (req, res) => {
    const { Name } = req.query;
    // Chỉ lấy đúng các cột cần hiển thị, KHÔNG lấy cột password
    // để tránh lộ hash mật khẩu ra phía client (xem F12 → Network).
    const query =
      "SELECT idnguoidung, email, ten, tuoi, gioitinh, ngaysinh, sdt, role FROM User WHERE ten = ?";
    db.query(query, [Name], (err, results) => {
      if (err) {
        console.error("Lỗi truy vấn:", err);
        res.status(500).json({ error: "Lỗi truy vấn cơ sở dữ liệu" });
      } else {
        res.json(results);
      }
    });
  },

  updateProfile: (req, res) => {
    const { formData, Name } = req.body;
    const { tuoi, gioitinh, ngaysinh, sdt } = formData;
    // console.log(Name, formData);
    const query = `
      UPDATE User 
      SET tuoi = ?, gioitinh = ?, ngaysinh = ?, sdt = ? 
      WHERE ten = ?
    `;

    db.query(query, [tuoi, gioitinh, ngaysinh, sdt, Name], (err, result) => {
      if (err) {
        console.error(err);
        res
          .status(500)
          .send({ message: "Cập nhật không thành công", error: err });
      } else {
        res.status(200).send({ message: "Cập nhật thành công", result });
      }
    });
  },
  updatepassword: (req, res) => {
    const { oldPassword, newPassword, Name } = req.body;

    // Bắt buộc nhập mật khẩu cũ để xác thực
    if (!oldPassword || !newPassword) {
      return res
        .status(400)
        .send({ message: "Vui lòng nhập đầy đủ mật khẩu cũ và mật khẩu mới." });
    }

    if (!isValidPassword(newPassword)) {
      return res
        .status(400)
        .send({ message: "Mật khẩu mới phải có ít nhất 8 ký tự, bao gồm cả chữ và số." });
    }

    // 1. Lấy mật khẩu (hash) hiện tại của người dùng
    db.query("SELECT password FROM User WHERE ten = ?", [Name], (selErr, rows) => {
      if (selErr) {
        console.error("Lỗi truy vấn lấy mật khẩu:", selErr);
        return res
          .status(500)
          .send({ message: "Cập nhật không thành công", error: selErr });
      }
      if (!rows || rows.length === 0) {
        return res.status(404).send({ message: "Không tìm thấy người dùng." });
      }

      // 2. So sánh mật khẩu cũ với hash trong DB
      bcrypt.compare(oldPassword, rows[0].password, (cmpErr, isMatch) => {
        if (cmpErr) {
          console.error("Lỗi so sánh mật khẩu:", cmpErr);
          return res
            .status(500)
            .send({ message: "Cập nhật không thành công", error: cmpErr });
        }
        if (!isMatch) {
          return res.status(400).send({ message: "Mật khẩu cũ không đúng." });
        }

        // 3. Mật khẩu cũ đúng → hash mật khẩu mới rồi cập nhật
        bcrypt.hash(newPassword, 10, (hashErr, hashednewPassword) => {
          if (hashErr) {
            console.error("Hash mật khẩu mới thất bại:", hashErr);
            return res
              .status(500)
              .send({ message: "Cập nhật không thành công", error: hashErr });
          }

          const query = `
        UPDATE User
        SET password = ?
        WHERE ten = ?
      `;

          db.query(query, [hashednewPassword, Name], (queryErr, result) => {
            if (queryErr) {
              console.error("Lỗi truy vấn cập nhật:", queryErr);
              return res
                .status(500)
                .send({ message: "Cập nhật không thành công", error: queryErr });
            }

            res.status(200).send({ message: "Cập nhật thành công", result });
          });
        });
      });
    });
  },

  getOrder: (req, res) => {
    const { name } = req.params;
    // Tìm idnguoidung từ bảng User dựa vào tên người dùng (name)
    db.execute(
      "SELECT idnguoidung FROM User WHERE ten = ?",
      [name],
      (err, userRows) => {
        if (err) {
          console.error("Error finding user:", err);
          return res
            .status(500)
            .json({ error: "Đã xảy ra lỗi khi tìm người dùng" });
        }

        if (userRows.length === 0) {
          return res.status(404).json({ error: "Không tìm thấy người dùng" });
        }

        const idnguoidung = userRows[0].idnguoidung;
        db.execute(
          "SELECT * FROM DonHang WHERE idnguoidung = ?",
          [idnguoidung],
          (err, orders) => {
            if (err) {
              console.error("Error fetching orders:", err);
              return res
                .status(500)
                .json({ error: "Đã xảy ra lỗi khi lấy đơn hàng" });
            }

            const orderIds = orders.map((order) => order.iddonhang);

            if (orderIds.length > 0) {
              const placeholders = orderIds.map(() => "?").join(",");
              db.query(
                `SELECT * FROM DonHangChiTiet WHERE iddonhang IN (${placeholders})`,
                orderIds,
                (err, orderDetails) => {
                  if (err) {
                    console.error("Error fetching order details:", err);
                    return res.status(500).json({
                      error: "Đã xảy ra lỗi khi lấy chi tiết đơn hàng",
                    });
                  }

                  orders.forEach((order) => {
                    order.details = orderDetails.filter(
                      (detail) => detail.iddonhang === order.iddonhang
                    );
                  });

                  res.status(200).json(orders);
                }
              );
            } else {
              res.status(200).json([]);
            }
          }
        );
      }
    );
  },

  postOrder: async (req, res) => {
    const {
      cart,
      name,
      solongsanpham,
      tongtien,
      trangthai,
      diachinhan,
      tennguoinhan,
      sdtnguoinhan,
    } = req.body;

    // Kiểm tra số điện thoại ở phía server: bắt đầu bằng số 0 và đủ 10 chữ số
    // (dùng đúng điều kiện như form đặt hàng ở frontend)
    if (!/^0\d{9}$/.test(sdtnguoinhan || "")) {
      return res.status(400).json({
        error:
          "Số điện thoại không hợp lệ (phải gồm 10 chữ số và bắt đầu bằng số 0).",
      });
    }

    // Tìm idnguoidung từ bảng User dựa vào tên người dùng (name)
    db.execute(
      "SELECT idnguoidung FROM User WHERE ten = ?",
      [name],
      (err, userRows) => {
        if (err) {
          console.error("Error finding user:", err);
          return res
            .status(500)
            .json({ error: "Đã xảy ra lỗi khi tìm người dùng" });
        }

        if (userRows.length === 0) {
          return res.status(404).json({ error: "Không tìm thấy người dùng" });
        }

        const idnguoidung = userRows[0].idnguoidung;

        // Thêm đơn hàng vào bảng DonHang
        db.execute(
          "INSERT INTO DonHang (idnguoidung, solongsanpham, tongtien, trangthai,diachinhan,tennguoinhan,sdtnguoinhan) VALUES (?, ?, ?, ?, ?, ?, ?)",
          [
            idnguoidung,
            solongsanpham,
            tongtien,
            trangthai,
            diachinhan,
            tennguoinhan,
            sdtnguoinhan,
          ],
          (err, insertDonHang) => {
            if (err) {
              console.error("Error inserting order:", err);
              return res
                .status(500)
                .json({ error: "Đã xảy ra lỗi khi thêm đơn hàng" });
            }

            const iddonhang = insertDonHang.insertId;

            // Thêm chi tiết đơn hàng vào bảng DonHangChiTiet
            const promises = cart.map((item) => {
              return new Promise((resolve, reject) => {
                db.execute(
                  "INSERT INTO DonHangChiTiet (iddonhang, hinhanh, tensanpham, price, Quantity) VALUES (?, ?, ?, ?, ?)",
                  [
                    iddonhang,
                    item.hinhanh,
                    item.tensp,
                    item.giaban,
                    item.quantity,
                  ],
                  (err, result) => {
                    if (err) {
                      console.error("Error inserting order detail:", err);
                      reject(err);
                    } else {
                      resolve(result);
                    }
                  }
                );
              });
            });

            Promise.all(promises)
              .then(() => {
                res
                  .status(200)
                  .json({ message: "Đã thêm đơn hàng thành công" });
              })
              .catch((error) => {
                console.error("Error inserting order details:", error);
                res
                  .status(500)
                  .json({ error: "Đã xảy ra lỗi khi thêm chi tiết đơn hàng" });
              });
          }
        );
      }
    );
  },
  updateOrderbyId: (req, res) => {
    const iddonhang = req.params.iddonhang;
    const { trangthai } = req.body;

    db.execute(
      "UPDATE DonHang SET trangthai = ? WHERE iddonhang = ?",
      [trangthai, iddonhang],
      (err, result) => {
        if (err) {
          console.error("Error updating order:", err);
          return res
            .status(500)
            .json({ error: "Đã xảy ra lỗi khi cập nhật đơn hàng" });
        }

        if (trangthai === "Đang giao") {
          db.execute(
            "SELECT * FROM DonHangChiTiet WHERE iddonhang = ?",
            [iddonhang],
            (err, orderDetails) => {
              if (err) {
                console.error("Error fetching order details:", err);
                return res.status(500).json({
                  error: "Đã xảy ra lỗi khi lấy chi tiết đơn hàng",
                });
              }

              // Cập nhật số lượng sản phẩm trong bảng SanPham
              const promises = orderDetails.map((detail) => {
                return new Promise((resolve, reject) => {
                  db.execute(
                    "UPDATE SanPham SET soluong = soluong - ? WHERE tensp = ?",
                    [detail.Quantity, detail.tensanpham],
                    (err, result) => {
                      if (err) {
                        console.error(
                          `Error updating quantity for product ${detail.idsp}:`,
                          err
                        );
                        reject(err);
                      } else {
                        resolve(result);
                      }
                    }
                  );
                });
              });

              Promise.all(promises)
                .then(() => {
                  res
                    .status(200)
                    .json({ message: "Cập nhật đơn hàng thành công" });
                })
                .catch((error) => {
                  console.error("Error updating product quantities:", error);
                  res.status(500).json({
                    error: "Đã xảy ra lỗi khi cập nhật số lượng sản phẩm",
                  });
                });
            }
          );
        } else {
          res.status(200).json({ message: "Cập nhật đơn hàng thành công" });
        }
      }
    );
  },
  deleteProduct: async (req, res) => {
    try {
      const { idsp } = req.params;

      const query = "DELETE FROM SanPham WHERE idsp = ?";
      await db.query(query, [idsp]);

      res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Error deleting product" });
    }
  },
};
