// ============================================================================
// Server.js — ĐIỂM KHỞI ĐỘNG (entry point) CỦA BACKEND
// ----------------------------------------------------------------------------
// LUỒNG KHỞI ĐỘNG:
//   1. Nạp biến môi trường từ file .env  (DB_HOST, DB_USER, JWT_SECRET, PORT...)
//   2. Tạo app Express + gắn các middleware toàn cục (JSON parser, CORS)
//   3. Gọi require("./api/router")(app) để ĐĂNG KÝ toàn bộ endpoint
//   4. Lắng nghe cổng PORT (mặc định 3000)
//
// LƯU Ý KHI BÁO CÁO: đây là kiến trúc 3 lớp đơn giản
//   Server.js (khởi động) -> router.js (định tuyến + phân quyền)
//   -> Controller/*.js (nghiệp vụ + truy vấn SQL) -> Database.js (kết nối MySQL)
// ============================================================================

require("dotenv").config(); // Phải đặt TRÊN CÙNG: các module require sau đó mới đọc được process.env

// Thiếu khóa ký token thì dừng ngay, không dùng khóa mặc định ai cũng đoán được.
if (!process.env.JWT_SECRET) {
  console.error("❌ Thiếu JWT_SECRET. Hãy tạo file Food_Be/.env từ .env.example.");
  process.exit(1);
}

let express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const app = express();

// Cổng chạy server. Ưu tiên .env, nếu không có thì mặc định 3000.
// (Frontend gọi API qua REACT_APP_API_URL = http://localhost:3000)
const PORT = process.env.PORT || 3000;

// --- Middleware toàn cục: chạy TRƯỚC mọi route ---
app.use(express.json()); // Parse body dạng JSON  -> req.body
app.use(bodyParser.urlencoded({ extended: true })); // Parse body dạng form-urlencoded
app.use(bodyParser.json()); // (trùng chức năng với express.json ở trên — có thể lược bớt)
// CORS mở cho mọi origin: cần thiết vì FE chạy cổng 3001/3002 còn BE chạy cổng 3000.
// ⚠️ Môi trường thật nên giới hạn: cors({ origin: "https://ten-mien-that" })
app.use(cors());

// Nạp file định tuyến. router.js export ra 1 hàm nhận `app` rồi tự gắn route vào.
let routes = require("./api/router");
routes(app);

// Bật server, in ra địa chỉ để dev bấm vào mở nhanh
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});
