# 🔍 PHÂN TÍCH LOGIC & BỘ CÂU HỎI PHẢN BIỆN — DỰ ÁN SWEET HOUSE

> **Mục đích tài liệu:** Chuẩn bị cho buổi báo cáo/bảo vệ đồ án.
> Gồm 2 phần: **(A)** Bộ câu hỏi hội đồng có thể hỏi + gợi ý trả lời, và
> **(B)** Phân tích chi tiết từng thành phần kèm trích dẫn mã nguồn.
>
> Toàn bộ mã nguồn đã được ghi chú trực tiếp bằng tiếng Việt — mở file lên là
> đọc được giải thích ngay tại chỗ. Tài liệu này là bản tổng hợp cấp cao hơn.

---

## 📑 MỤC LỤC

**PHẦN A — BỘ CÂU HỎI**
- [A1. Câu hỏi về Kiến trúc tổng thể](#a1-kiến-trúc-tổng-thể)
- [A2. Câu hỏi về Xác thực & Phân quyền](#a2-xác-thực--phân-quyền)
- [A3. Câu hỏi về Giỏ hàng & Đặt hàng](#a3-giỏ-hàng--đặt-hàng)
- [A4. Câu hỏi về Quản lý tồn kho](#a4-quản-lý-tồn-kho)
- [A5. Câu hỏi về Cơ sở dữ liệu](#a5-cơ-sở-dữ-liệu)
- [A6. Câu hỏi "khó" — nên chuẩn bị kỹ](#a6-câu-hỏi-khó)

**PHẦN B — PHÂN TÍCH THÀNH PHẦN**
- [B1. Sơ đồ kiến trúc & luồng dữ liệu](#b1-sơ-đồ-kiến-trúc)
- [B2. Backend — từng file](#b2-backend)
- [B3. Frontend — từng file](#b3-frontend)
- [B4. Cơ sở dữ liệu — 9 bảng](#b4-cơ-sở-dữ-liệu)
- [B5. Bảng tổng hợp điểm mạnh / hạn chế](#b5-tổng-hợp)
- [B6. Kịch bản demo an toàn](#b6-kịch-bản-demo)

---
---

# PHẦN A — BỘ CÂU HỎI PHẢN BIỆN

## A1. KIẾN TRÚC TỔNG THỂ

### ❓ Câu 1: Tại sao chia dự án thành 2 phần Food_FE và Food_Be riêng biệt?

**Gợi ý trả lời:**
Đây là kiến trúc **tách rời (decoupled) client–server**, giao tiếp qua REST API dạng JSON.

| Ưu điểm | Giải thích trong dự án |
|---------|------------------------|
| Phát triển song song | Sửa giao diện không phải build lại server |
| Tái sử dụng API | Cùng bộ API này có thể dùng cho ứng dụng di động sau này |
| Triển khai độc lập | FE lên Vercel/Netlify, BE lên VPS riêng |
| Phân tách trách nhiệm rõ | FE lo hiển thị, BE lo dữ liệu và bảo mật |

**Trích dẫn:** Điểm nối duy nhất giữa 2 phần là biến `REACT_APP_API_URL`
trong [`Food_FE/src/api/axiosConfig.js:24`](Food_FE/src/api/axiosConfig.js) —
đổi 1 dòng này là chuyển được sang server khác.

---

### ❓ Câu 2: Luồng đi của một request từ đầu đến cuối như thế nào?

**Gợi ý trả lời — lấy ví dụ "đặt hàng":**

```
① Component Cart.jsx gọi        axiosInstance.post("/order", data)
                                          ↓
② Request interceptor tự gắn    Authorization: Bearer <token>
   (axiosConfig.js)                       ↓
③ Server.js nhận, chạy          express.json() → cors()
                                          ↓
④ router.js khớp route          app.route("/order").post(requireAuth, ...)
                                          ↓
⑤ middleware/auth.js            jwt.verify() → gắn req.user → next()
                                          ↓
⑥ ProductController.postOrder   validate SĐT → tra idnguoidung
                                → INSERT DonHang → INSERT DonHangChiTiet
                                          ↓
⑦ Database.js                   db.execute() gửi lệnh SQL xuống MySQL
                                          ↓
⑧ Trả JSON ngược lên            res.status(200).json({message: "..."})
                                          ↓
⑨ Cart.jsx                      clearCart() → navigate("/Orders")
```

Ghi nhớ 4 tầng: **Route → Middleware → Controller → Database**.

---

### ❓ Câu 3: Vì sao dùng Context API mà không dùng Redux?

**Gợi ý trả lời:**
Dự án có **3 Context** và quy mô state khá nhỏ:

| Context | File | Dữ liệu quản lý |
|---------|------|-----------------|
| CartContext | `src/Context/CartContext.js` | Giỏ hàng (phức tạp nhất) |
| FavoritesContext | `src/Components/Favorites/FavoritesContext.js` | Danh sách yêu thích |
| AuthContext | `src/Context/AuthContext.js` | ⚠️ Khai báo nhưng gần như không dùng |

Redux phù hợp khi state lớn, nhiều tương tác chéo, cần công cụ time-travel debug.
Ở quy mô này Context là đủ, tránh thêm phụ thuộc và mã soạn sẵn (boilerplate).

> ⚠️ **Cẩn thận:** nếu bị hỏi sâu về AuthContext, xem [Câu 18](#-câu-18-authcontext-được-tạo-ra-để-làm-gì-mà-sao-hầu-như-không-thấy-dùng) — đây là điểm yếu thật, nên chủ động thừa nhận.

---

## A2. XÁC THỰC & PHÂN QUYỀN

### ❓ Câu 4: JWT hoạt động thế nào trong dự án này?

**Gợi ý trả lời:**

```
ĐĂNG NHẬP                          MỖI REQUEST SAU ĐÓ
─────────                          ───────────────────
POST /login                        GET /favorites
  ↓ bcrypt.compare() đúng            ↓ Header: Bearer eyJhbGc...
  ↓ jwt.sign({                       ↓ jwt.verify(token, JWT_SECRET)
      idnguoidung, role, ten         ↓ hợp lệ → req.user = payload
    }, JWT_SECRET, {expiresIn:"7d"}) ↓ controller dùng req.user.idnguoidung
  ↓ trả token về FE
  ↓ localStorage.setItem("token")
```

**Ba điều cần nhấn mạnh:**
1. **Stateless** — server không lưu phiên, mọi thông tin nằm trong token
2. **Không mã hóa, chỉ ký** — ai cũng decode xem được payload, nên **tuyệt đối
   không đặt mật khẩu vào payload**
3. **Chống giả mạo bằng chữ ký** — sửa payload thì chữ ký sai, `jwt.verify` từ chối

**Trích dẫn:** [`Food_Be/api/Controller/ProductController.js`](Food_Be/api/Controller/ProductController.js) hàm `Login`,
và [`Food_Be/api/middleware/auth.js`](Food_Be/api/middleware/auth.js).

---

### ❓ Câu 5: Phân biệt requireAuth và requireAdmin?

| | requireAuth | requireAdmin |
|---|---|---|
| Trả lời câu hỏi | "Bạn là ai?" | "Bạn được làm gì?" |
| Thuật ngữ | Authentication (xác thực) | Authorization (phân quyền) |
| Mã lỗi khi thất bại | **401** Unauthorized | **403** Forbidden |
| Cách cài đặt | `jwt.verify()` | Gọi lại `requireAuth` rồi kiểm `role !== "Admin"` |

**Trích dẫn:** `requireAdmin` **tái sử dụng** `requireAuth` bằng cách truyền một
"hàm next giả" — kỹ thuật gọn, không lặp code
([`middleware/auth.js`](Food_Be/api/middleware/auth.js)).

---

### ❓ Câu 6 ⭐: Nếu em mở DevTools sửa `localStorage.role = "Admin"` thì có vào được trang quản trị không?

> **Đây là câu hỏi được hỏi nhiều nhất. Phải trả lời dứt khoát.**

**Trả lời:**
**Vào được GIAO DIỆN, nhưng KHÔNG lấy được DỮ LIỆU.**

```
Sửa localStorage.role = "Admin"
        ↓
ProtectedRoute.js đọc localStorage → cho qua → thấy layout trang /admin
        ↓
Nhưng mọi bảng đều TRỐNG, vì:
GET /stats, /users, /getProductinadmin ... đều bị requireAdmin chặn
        ↓
jwt.verify(token) → token giả không đúng chữ ký JWT_SECRET → 401
hoặc token thật của Customer → role trong TOKEN vẫn là "Customer" → 403
```

**Nguyên tắc cần nói rõ:**
> **Frontend bảo vệ TRẢI NGHIỆM · Backend bảo vệ DỮ LIỆU.**
> `role` trong localStorage sửa được, nhưng `role` trong **payload đã ký của
> token** thì không — sửa là chữ ký hỏng ngay.

**Trích dẫn:** [`Food_FE/src/routes/ProtectedRoute.js`](Food_FE/src/routes/ProtectedRoute.js) (tầng giao diện)
và [`Food_Be/api/router.js`](Food_Be/api/router.js) (tầng dữ liệu — nơi bảo vệ thật).

---

### ❓ Câu 7: Vì sao có tới 2 cơ chế hết hạn phiên?

**Gợi ý trả lời:**

| | Tầng Backend | Tầng Frontend |
|---|---|---|
| Cơ chế | JWT `expiresIn: "7d"` | Idle timeout 1 giờ |
| Tính chất | Cứng, không thể vượt | Mềm, gia hạn khi có thao tác |
| File | `ProductController.Login` | `utils/session.js` + `hooks/useIdleTimeout.js` |
| Người dùng cảm nhận | Hiếm khi | Hằng ngày |

Tầng FE mô phỏng cách ngân hàng điện tử làm: rời máy đi ăn trưa quay lại thì
phải đăng nhập lại. Có **throttle 10 giây** để sự kiện `mousemove` không ghi
localStorage hàng trăm lần/giây.

> ⚠️ **Hạn chế phải thừa nhận:** đây là kỷ luật phía client. Ai copy được token
> vẫn gọi API suốt 7 ngày. Muốn chặn thật cần refresh-token + danh sách đen ở server.

---

### ❓ Câu 8: Mật khẩu được bảo vệ ra sao?

**Gợi ý trả lời — 4 lớp:**

1. **Hash bcrypt 10 vòng salt** khi đăng ký (`bcrypt.hash(password, 10)`)
2. **Không thể giải mã ngược** — chỉ so sánh bằng `bcrypt.compare()`
3. **Quy tắc độ mạnh** ≥ 8 ký tự, có cả chữ và số — kiểm ở **cả FE lẫn BE**
4. **Bắt nhập mật khẩu cũ** khi đổi mật khẩu

**Trích dẫn:** `isValidPassword` trong [`ProductController.js`](Food_Be/api/Controller/ProductController.js),
và hàm `updatepassword` với 4 tầng callback lồng nhau.

> ⚠️ **Điểm còn sót — nên chủ động nêu:** `getUsers` trong AdminController dùng
> `SELECT *` nên **trả cả cột password (hash) về trình duyệt**. Đối chiếu,
> `getProfile` đã liệt kê cột tường minh để tránh đúng lỗi này.
> **Cách sửa:** liệt kê cột, bỏ `password`.

---

## A3. GIỎ HÀNG & ĐẶT HÀNG

### ❓ Câu 9 ⭐: Cùng một món trà sữa, khách chọn size S và size L thì giỏ hàng xử lý thế nào?

> **Đây là câu hỏi hay nhất để thể hiện chiều sâu kỹ thuật.**

**Trả lời:** Dùng **khóa tổ hợp** thay cho `idsp`.

```javascript
// Food_FE/src/Context/CartContext.js
const buildKey = (idsp, size, toppings) =>
  `${idsp}|${size || "M"}|${(toppings || []).slice().sort().join(",")}`;
```

| Thao tác | Khóa sinh ra | Kết quả |
|---|---|---|
| Trà sữa #7, size S | `7\|S\|` | Dòng 1 |
| Trà sữa #7, size L + kem cheese | `7\|L\|Kem cheese` | Dòng 2 (riêng) |
| Trà sữa #7, size S (lần nữa) | `7\|S\|` | Cộng dồn vào Dòng 1 |

**Hai chi tiết nhỏ nhưng quan trọng — nên nói ra:**
- `.sort()` → chọn topping theo thứ tự `[A,B]` hay `[B,A]` đều ra **cùng một khóa**
- `.slice()` → tạo bản sao trước khi sort, vì `.sort()` **sửa trực tiếp mảng gốc**,
  làm vậy sẽ vi phạm tính bất biến (immutability) của React

---

### ❓ Câu 10: Giá tiền của topping được cộng vào lúc nào?

**Gợi ý trả lời — chuỗi 3 bước:**

```
① ProductDetail.jsx  →  extraPrice = phụ phí size + Σ phụ phí topping
                        (bọc useMemo, chỉ tính lại khi size/topping đổi)

② CartContext.addItem →  giaban = giá gốc + extraPrice   ← LƯU ĐƠN GIÁ ĐÃ GỘP
                        basePrice = giá gốc              ← giữ để tham chiếu

③ Cart.jsx            →  tongtien = Σ (giaban × quantity)
```

**Vì sao gộp vào `giaban`?** Để mọi nơi tính tiền chỉ cần `giaban × quantity`,
không phải cộng lại topping — logic nhất quán từ FE tới BE.

**Ví dụ số:** Trà Sữa Matcha 49.000 + size L (10.000) + Kem cheese (10.000)
= **69.000đ/ly**.

---

### ❓ Câu 11: Giỏ hàng lưu ở đâu? Vì sao không lưu lên server?

**Gợi ý trả lời:**

| | Giỏ hàng | Yêu thích |
|---|---|---|
| Nơi lưu | Chỉ `localStorage` | localStorage **+ đồng bộ server** |
| Đổi máy có còn? | ❌ Không | ✅ Có |
| Lý do thiết kế | Dữ liệu tạm, khách chưa đăng nhập vẫn dùng được | Dữ liệu lâu dài, gắn với tài khoản |

Giỏ hàng lưu local cho phép **khách vãng lai vẫn thêm món** — chỉ khi bấm đặt
hàng mới yêu cầu đăng nhập (kèm cơ chế quay lại giỏ sau khi đăng nhập).

**Trích dẫn:** `useEffect` trong `CartContext` tự ghi localStorage mỗi khi `cart` đổi
— nhờ vậy không hàm nào phải tự nhớ việc lưu.

---

### ❓ Câu 12: Khách chưa đăng nhập bấm "Đặt hàng" thì sao?

**Gợi ý trả lời — luồng redirect-after-login:**

```
Cart.jsx handleConfirm()
   không có token → navigate("/Login", { state: { from: "/cart" } })
                                                   ↑ ghi nhớ nơi cần quay lại
Login.jsx
   const from = location.state?.from || "/"
   đăng nhập thành công → navigate(from) → QUAY LẠI ĐÚNG GIỎ HÀNG
```

Khách **không bị mất mạch mua hàng** — chi tiết nhỏ nhưng thể hiện sự chỉn chu.

---

## A4. QUẢN LÝ TỒN KHO

### ❓ Câu 13 ⭐: Số lượng hàng bị trừ vào thời điểm nào?

**Trả lời:** Khi **Admin chuyển đơn sang trạng thái "Đang giao"** — không phải
lúc đặt hàng.

```
Chờ xác nhận ──Admin──> Đang xử lý ──Admin──> Đang giao ──Khách──> Đã giao
     │                                            ▲
     └──Khách hủy──> Đã hủy               ★ TRỪ KHO TẠI ĐÂY
```

**Vì sao chọn mốc này?** Hàng chỉ bị trừ khi **thực sự xuất kho**. Khách hủy ở
bước trước thì kho không đổi → **không phải viết logic hoàn kho**.

**Trích dẫn:** `updateOrderbyId` trong [`ProductController.js`](Food_Be/api/Controller/ProductController.js) —
nhánh `if (trangthai === "Đang giao")`.

---

### ❓ Câu 14 ⚠️: Nhưng chạy thử thì kho không bị trừ. Vì sao?

> **Đây là lỗi thật, có thể bị phát hiện khi demo. Nên chủ động trình bày.**

**Nguyên nhân — chuỗi sự kiện:**

```
① Cart.jsx  itemDisplayName() nối tùy chọn vào tên sản phẩm:
     "Trà Sữa Matcha"  →  "Trà Sữa Matcha (Size L, Kem cheese)"

② Tên đã bị đổi này được lưu vào cột DonHangChiTiet.tensanpham

③ Backend trừ kho bằng:
     UPDATE SanPham SET soluong = soluong - ? WHERE tensp = ?
                                                     ↑
     Bảng SanPham chỉ có "Trà Sữa Matcha", KHÔNG có chuỗi kèm ngoặc
     → khớp 0 dòng → KHÔNG TRỪ KHO

④ Nhưng UPDATE 0 dòng KHÔNG PHẢI LỖI SQL → API vẫn trả "Cập nhật thành công"
   → lỗi bị che hoàn toàn, không ai biết
```

**Nguyên nhân gốc:** Bảng `DonHangChiTiet` **thiếu cột `idsp`** — buộc phải khớp
bằng tên, mà tên lại bị biến đổi.

**Hướng sửa (nên trình bày như phần "hướng phát triển"):**

```sql
ALTER TABLE DonHangChiTiet ADD COLUMN idsp INT;
ALTER TABLE DonHangChiTiet ADD COLUMN size VARCHAR(10);
ALTER TABLE DonHangChiTiet ADD COLUMN topping VARCHAR(255);
ALTER TABLE DonHangChiTiet ADD COLUMN ghichu TEXT;
```

```javascript
// Rồi trừ kho theo id thay vì tên:
UPDATE SanPham SET soluong = soluong - ? WHERE idsp = ?
```

Cách này còn giúp **tách bạch tên món và tùy chọn** khi hiển thị hóa đơn.

---

### ❓ Câu 15: Nếu 2 khách cùng mua món cuối cùng thì sao?

**Trả lời thẳng:** Hệ thống hiện **chưa xử lý được tình huống này**.

Các thiếu sót:
- Chưa kiểm tra tồn kho ở server lúc đặt hàng (chỉ kiểm ở `CartContext` phía FE)
- Chưa có **transaction** và **khóa dòng** (row lock)
- `soluong` có thể xuống **âm**

**Hướng sửa đúng chuẩn:**

```sql
START TRANSACTION;
SELECT soluong FROM SanPham WHERE idsp = ? FOR UPDATE;  -- khóa dòng
-- kiểm tra đủ hàng
UPDATE SanPham SET soluong = soluong - ? WHERE idsp = ? AND soluong >= ?;
COMMIT;  -- hoặc ROLLBACK nếu thiếu hàng
```

---

## A5. CƠ SỞ DỮ LIỆU

### ❓ Câu 16: Vì sao tách SanPham / SanPhamChiTiet và DonHang / DonHangChiTiet?

**Gợi ý trả lời — 2 lý do khác nhau:**

| Cặp bảng | Quan hệ | Lý do tách |
|---|---|---|
| SanPham ↔ SanPhamChiTiet | **1–1** | Tách trường dài (`motasanpham` kiểu TEXT) khỏi bảng chính → truy vấn danh sách nhẹ hơn (`/getProduct` không cần đọc mô tả) |
| DonHang ↔ DonHangChiTiet | **1–N** | Một đơn có nhiều dòng sản phẩm — chuẩn hóa bắt buộc |

---

### ❓ Câu 17 ⭐: Vì sao DonHangChiTiet lưu tên và giá sản phẩm thay vì chỉ lưu idsp?

> **Câu này trả lời tốt sẽ rất ghi điểm — đây là một quyết định thiết kế ĐÚNG.**

**Trả lời:** Đây là kỹ thuật **snapshot (chụp ảnh dữ liệu tại thời điểm giao dịch)**.

```
Hôm nay:  Khách mua Trà Sữa với giá 45.000đ
          → DonHangChiTiet lưu { tensanpham: "Trà Sữa", price: 45000 }

Tháng sau: Admin tăng giá lên 55.000đ, hoặc XÓA hẳn món đó

Hóa đơn cũ:  vẫn hiện ĐÚNG 45.000đ ✓
Nếu chỉ lưu idsp: hóa đơn cũ sẽ hiện 55.000đ (SAI LỊCH SỬ)
                  hoặc trống trơn nếu món đã bị xóa
```

**Đây là nguyên tắc chung của mọi hệ thống thương mại điện tử và kế toán:**
dữ liệu giao dịch phải **bất biến theo thời gian**.

> ⚠️ **Nhưng đánh đổi là:** không trừ kho theo id được (xem [Câu 14](#-câu-14-️-nhưng-chạy-thử-thì-kho-không-bị-trừ-vì-sao)).
> **Giải pháp đúng là lưu CẢ HAI:** `idsp` (để liên kết nghiệp vụ) **và**
> `tensanpham`/`price` (để giữ lịch sử).

---

## A6. CÂU HỎI KHÓ

### ❓ Câu 18: AuthContext được tạo ra để làm gì mà sao hầu như không thấy dùng?

> **Nên CHỦ ĐỘNG thừa nhận — thừa nhận đúng sẽ được đánh giá cao hơn là bị vặn ra.**

**Trả lời:** Dự án đang có **hai nguồn sự thật song song** cho trạng thái đăng nhập:

| | Nguồn 1: localStorage | Nguồn 2: AuthContext |
|---|---|---|
| Phạm vi dùng | ~95% dự án | Đúng **1 file**: `Pages/Favorites/Favorites.jsx` |
| Ai ghi vào | `Login.jsx`, `AdminLogin.jsx` | ⚠️ **Không ai** — hàm `login()` không được gọi |

**Hệ quả thực tế (một lỗi có thật):**
Vì `login()` không bao giờ được gọi nên `user` **luôn bằng `null`**.
→ Ở trang Yêu thích, bấm "Thêm vào giỏ" sẽ **luôn bị đá về `/Login`**,
kể cả khi đang đăng nhập bình thường.

**Hai hướng sửa:**
- **(A) Nhanh:** Bỏ `AuthContext`, đổi `Favorites.jsx` sang kiểm tra `localStorage`
- **(B) Chuẩn:** Khởi tạo `user` từ localStorage lúc mở app, cho `Login.jsx` gọi
  `login()`, `Navbar.jsx` gọi `logout()` — kiến trúc đẹp hơn nhưng sửa nhiều file

---

### ❓ Câu 19: Vì sao API `/getProfile` và `/order/:name` định danh bằng TÊN mà không dùng ID trong token?

> **Câu hỏi sắc. Cần nhận diện đây là lỗ hổng thật.**

**Trả lời:** Đây là **hạn chế thiết kế** kế thừa từ giai đoạn đầu của dự án.

**Ba vấn đề phát sinh:**

1. **Lỗ hổng truy cập ngang (IDOR)** — đã đăng nhập là truyền tên bất kỳ để xem
   hồ sơ/đơn hàng của người khác
2. **Cột `ten` không UNIQUE** — 2 người trùng tên sẽ đọc/ghi đè dữ liệu của nhau
3. **Thừa 1 truy vấn** — phải `SELECT idnguoidung FROM User WHERE ten = ?` trước
   mọi thao tác, trong khi id đã nằm sẵn trong token

**Cách sửa (đơn giản, an toàn):**

```javascript
// Trước:
const { Name } = req.query;
"... WHERE ten = ?", [Name]

// Sau:
const { idnguoidung } = req.user;   // lấy từ TOKEN — không thể giả mạo
"... WHERE idnguoidung = ?", [idnguoidung]
```

**Điểm mạnh cần nêu kèm:** file
[`UserFeaturesController.js`](Food_Be/api/Controller/UserFeaturesController.js)
(yêu thích, bình luận) **đã làm ĐÚNG** — luôn dùng `req.user.idnguoidung`.
Đây là mẫu chuẩn để nhân rộng cho các controller còn lại.

---

### ❓ Câu 20 ⭐: Nếu em sửa giá trong request đặt hàng thì có mua rẻ được không?

> **Đây là câu hỏi bảo mật nặng ký nhất. Phải trả lời trung thực.**

**Trả lời: CÓ.** Server hiện **tin tuyệt đối** con số `tongtien` do client gửi.

```javascript
// Cart.jsx gửi lên:
{ tongtien: thanhtien, ... }        // ← số do FE tự tính

// postOrder nhận và ghi thẳng vào DB:
"INSERT INTO DonHang (..., tongtien, ...) VALUES (?, ...)", [..., tongtien, ...]
//                                                                 ↑ KHÔNG kiểm tra lại
```

Sửa request thành `tongtien: 1000` là đặt được đơn 1 triệu với giá 1 nghìn.

**Voucher cũng vậy:** `/voucher/validate` chỉ **tính toán**, còn khi đặt hàng FE
gửi số đã trừ mà **không gửi mã voucher** → server không xác thực lại.

**Hướng sửa đúng:**

```javascript
// Server TỰ TÍNH LẠI, không nhận tongtien từ client:
// 1. Nhận: cart (chỉ idsp + quantity + size + toppings) và voucherCode
// 2. SELECT giaban FROM SanPham WHERE idsp IN (...)
// 3. Cộng phụ phí size/topping theo bảng giá lưu ở SERVER
// 4. Xác thực lại voucher, tính tiền giảm
// 5. Ghi vào DonHang con số MÌNH TỰ TÍNH
```

**Nguyên tắc vàng cần phát biểu:**
> **Không bao giờ tin dữ liệu từ client với những thứ liên quan đến TIỀN và QUYỀN.**

---

### ❓ Câu 21: Vì sao không dùng transaction khi đặt hàng?

**Trả lời:** Đây là hạn chế đã nhận diện. Rủi ro cụ thể:

```
INSERT DonHang thành công       ✓
INSERT DonHangChiTiet lỗi giữa chừng  ✗
        ↓
Tồn tại một ĐƠN HÀNG RỖNG trong CSDL — không thể quay lui
```

**Cách sửa:**

```javascript
db.beginTransaction((err) => {
  db.execute("INSERT INTO DonHang ...", (err, result) => {
    if (err) return db.rollback(...);
    // ... insert chi tiết ...
    db.commit((err) => { if (err) return db.rollback(...); });
  });
});
```

**Lý do chưa làm:** `Database.js` dùng `createConnection` + API callback, viết
transaction sẽ lồng rất sâu. Nâng cấp đúng hướng là chuyển sang
`mysql2/promise` + `createPool` rồi dùng `async/await`.

---

### ❓ Câu 22: Dự án chịu được bao nhiêu người dùng đồng thời?

**Trả lời trung thực — 4 điểm nghẽn:**

| Điểm nghẽn | Vị trí | Hệ quả |
|---|---|---|
| **1 kết nối MySQL duy nhất** | `Database.js` dùng `createConnection` | Các request phải xếp hàng; kết nối rớt là phải khởi động lại server |
| **Không phân trang ở API** | `/getProduct`, `/getOrderAdmin` | Trả toàn bộ bảng; 10.000 sản phẩm là nghẽn |
| **Lọc/phân trang phía client** | `ListProducts`, `AdminProducts` | Tải toàn bộ về trình duyệt rồi mới cắt |
| **Không cache** | Toàn hệ thống | Mọi request đều xuống tận CSDL |

**Kết luận thành thật:** phù hợp cho **đồ án và quy mô cửa hàng nhỏ** (vài trăm
sản phẩm, vài chục người dùng đồng thời). Muốn mở rộng cần:
`createPool` → phân trang server-side → chỉ mục CSDL → Redis cache.

---
---

# PHẦN B — PHÂN TÍCH CHI TIẾT TỪNG THÀNH PHẦN

## B1. SƠ ĐỒ KIẾN TRÚC

```
┌────────────────────────── TRÌNH DUYỆT ──────────────────────────┐
│                                                                  │
│   React 18 + React Router 6 + Tailwind CSS                       │
│                                                                  │
│   ┌── App.js ─────────────────────────────────────────────┐      │
│   │  useIdleTimeout()  ← tự đăng xuất sau 1h không dùng    │      │
│   │  <AuthProvider>                                        │      │
│   │    <CartProvider>       ← giỏ hàng (localStorage)      │      │
│   │      <FavoritesProvider>← yêu thích (local + server)   │      │
│   │        <Routes />                                      │      │
│   └────────────────────────────────────────────────────────┘      │
│                              │                                    │
│                    axiosConfig.js                                 │
│              (tự gắn Bearer token vào mọi request)                │
└──────────────────────────────┼───────────────────────────────────┘
                               │ HTTP/JSON
┌──────────────────────────────▼───────────────────────────────────┐
│                     Node.js + Express 4  (cổng 3000)              │
│                                                                   │
│   Server.js                                                       │
│      └─ router.js  ← ĐỊNH TUYẾN + PHÂN QUYỀN                       │
│            ├─ middleware/auth.js  (requireAuth / requireAdmin)     │
│            ├─ multer              (upload ảnh → hinhanhmonan/)     │
│            └─ Controller/                                          │
│                 ├─ ProductController      (khách hàng)            │
│                 ├─ AdminController        (quản trị)              │
│                 └─ UserFeaturesController (yêu thích/voucher/BL)  │
│                              │                                    │
│                        Database.js                                │
└──────────────────────────────┼───────────────────────────────────┘
                               │ mysql2 (callback API)
┌──────────────────────────────▼───────────────────────────────────┐
│                   MySQL 8/9 — database `FoodStore`                │
│                                                                   │
│   User ──1:N──> DonHang ──1:N──> DonHangChiTiet                   │
│    │                                                              │
│    ├──1:N──> Favorites <──N:1── SanPham ──1:1──> SanPhamChiTiet   │
│    │                               │                              │
│    └──1:N──> BinhLuan <────────────┘         SanPham ──N:1──> Type│
│                                                                   │
│   Bảng độc lập:  TinTuc · Voucher                                 │
└───────────────────────────────────────────────────────────────────┘
```

---

## B2. BACKEND — PHÂN TÍCH TỪNG FILE

### 📄 `Server.js` (20 dòng)

| Nội dung | Chi tiết |
|---|---|
| **Vai trò** | Điểm khởi động — nạp env, gắn middleware, đăng ký route, mở cổng |
| **Điểm cần lưu ý** | `dotenv.config()` phải ở **dòng đầu tiên**, nếu không các module require sau đó đọc `process.env` sẽ ra `undefined` |
| **Hạn chế** | `cors()` mở cho **mọi origin** — môi trường thật nên giới hạn; `bodyParser.json()` trùng chức năng với `express.json()` |

---

### 📄 `api/Database.js` (22 dòng)

| Nội dung | Chi tiết |
|---|---|
| **Vai trò** | Tạo kết nối MySQL dùng chung (singleton nhờ cache module của Node) |
| **Điểm tốt** | Thông tin kết nối lấy từ `.env`, không hard-code; `process.exit(1)` khi lỗi để phát hiện sớm |
| **Hạn chế 1** | `createConnection` — **chỉ 1 kết nối**. Nên đổi sang `createPool({connectionLimit: 10})` |
| **Hạn chế 2** | API callback → controller phải lồng nhiều tầng. Nên dùng `mysql2/promise` |

---

### 📄 `api/middleware/auth.js` (40 dòng)

**Đây là file ngắn nhưng quan trọng nhất về bảo mật.**

```
                     Authorization: Bearer <token>
Client ────────────────────────────────────────────► requireAuth
                                                          │
                                        jwt.verify(token, JWT_SECRET)
                                          ┌───────────────┴───────────────┐
                                    hợp lệ │                              │ sai/hết hạn
                                          ▼                              ▼
                                req.user = payload                    401
                                    next()
                                       │
                            (nếu là requireAdmin)
                                       ▼
                            role === "Admin" ?  ──không──►  403
                                       │ có
                                       ▼
                                  Controller
```

**Kỹ thuật đáng nêu:** `requireAdmin` **tái sử dụng** `requireAuth` bằng cách
truyền vào một "hàm next giả" — không lặp code xác thực.

---

### 📄 `api/router.js` (141 dòng)

**Bảng phân quyền đầy đủ:**

| Mức | Endpoint |
|---|---|
| 🌐 **Công khai** | `/login` `/register` `/loginAdmin` `/getProduct` `/getType` `/getDetailProduct` `/Tintuc`(GET) `/comments/:idsp`(GET) `/voucher/validate` |
| 🔒 **requireAuth** | `/getProfile` `/updateProfile` `/updatepassword` `/order`(POST) `/order/:id`(PUT) `/order/:name`(GET) `/favorites/*` `/comments/:idsp`(POST) `/comment/:id`(DELETE) |
| 👑 **requireAdmin** | `/stats` `/users/*` `/getProductinadmin` `/getOrderAdmin` `/Product`(C-U-D) `/Type`(C-U-D) `/Tintuc`(C-U-D) |

**Cấu hình upload ảnh:**

```javascript
filename: Date.now() + path.extname(file.originalname)
// → "1782640071934.png"  — timestamp tránh trùng tên file

app.use("/assets", express.static(uploadDir));
// → ổ đĩa: Food_Be/hinhanhmonan/1782640071934.png
//   URL  : http://localhost:3000/assets/1782640071934.png
```

> ⚠️ **Thiếu:** chưa lọc loại file (có thể upload `.exe`) và chưa giới hạn dung lượng.
> Nên bổ sung `limits: { fileSize: 5*1024*1024 }` và `fileFilter`.

---

### 📄 `api/Controller/ProductController.js` (510 dòng)

| Hàm | Endpoint | Điểm nổi bật |
|---|---|---|
| `Login` | POST `/login` | bcrypt.compare + jwt.sign; trả kèm `idnguoidung` |
| `register` | POST `/register` | Kiểm email trùng → hash 10 vòng → INSERT. ⚠️ nhận `role` từ client |
| `getProduct` | GET `/getProduct` | INNER JOIN Type. ⚠️ sản phẩm `idType=NULL` bị ẩn |
| `getDetailProduct` | GET `/getDetailProduct` | Chỉ trả mô tả; phần còn lại FE lấy từ router state |
| `getProfile` | GET `/getProfile` | ✅ Liệt kê cột tường minh (không lộ password). ⚠️ tra theo `ten` |
| `updatepassword` | POST `/updatepassword` | **4 tầng callback**: SELECT → compare → hash → UPDATE |
| `getOrder` | GET `/order/:name` | **3 truy vấn** + ghép bằng `.filter()`. Sinh `?,?,?` cho `IN` |
| ⭐ `postOrder` | POST `/order` | INSERT DonHang → `Promise.all` INSERT N chi tiết |
| ⭐ `updateOrderbyId` | PUT `/order/:id` | Đổi trạng thái + **trừ kho khi "Đang giao"** |
| ❌ `deleteProduct` | *(không dùng)* | Dead code — `await` trên callback API không có tác dụng |

**Kỹ thuật đáng nêu trong `getOrder`:**

```javascript
const placeholders = orderIds.map(() => "?").join(",");  // → "?,?,?"
db.query(`SELECT * FROM DonHangChiTiet WHERE iddonhang IN (${placeholders})`, orderIds, ...)
```

Sinh động số dấu `?` theo số lượng đơn — **đây là cách làm ĐÚNG**. Nếu nối
trực tiếp id vào chuỗi SQL sẽ hở lỗ hổng SQL Injection.

---

### 📄 `api/Controller/AdminController.js` (477 dòng)

**`getStats` — kỹ thuật "hàng rào đếm" (barrier counter):**

```javascript
let done = 0;
keys.forEach((key) => {
  db.query(queries[key], (err, rows) => {
    // ... xử lý ...
    done++;
    if (done === keys.length) res.json(results);  // ← chỉ trả 1 lần
  });
});
```

6 truy vấn chạy **song song**, dùng biến đếm thay cho `Promise.all` (vì `db` là
callback API).

**Ý nghĩa các chỉ số:**

| Chỉ số | Truy vấn | Ghi chú |
|---|---|---|
| totalUsers | `WHERE role='Customer'` | Không tính tài khoản admin |
| totalRevenue | `SUM(tongtien) WHERE trangthai='Đã giao'` | Chỉ tính **doanh thu thực thu** |
| ordersByStatus | `GROUP BY trangthai` | Vẽ danh sách phân loại |
| recentOrders | `ORDER BY created_at DESC LIMIT 5` | 5 đơn mới nhất |

**`getOrderAdmin` — gom nhóm bằng `.reduce()`:**

```
SQL LEFT JOIN trả BẢNG PHẲNG (1 đơn 3 món → 3 dòng lặp thông tin đơn)
                    ↓ .reduce()
[{ iddonhang, tennguoinhan, ..., details: [{...}, {...}, {...}] }]
```

Điều kiện `if (row.iddonhangchitiet)` bỏ qua dòng NULL do LEFT JOIN sinh ra.

**⚠️ Ba lỗi cần biết trong nhóm CRUD tài khoản:**

| # | Lỗi | Hệ quả | Cách sửa |
|---|---|---|---|
| a | `getUsers` dùng `SELECT *` | Trả **hash mật khẩu** về trình duyệt | Liệt kê cột, bỏ `password` |
| b | `updateUsers` **không hash** password | Admin gõ mật khẩu mới → lưu dạng thô → người dùng **không đăng nhập được nữa** | `bcrypt.hash()` trước khi UPDATE |
| c | `if (err) throw err` trong callback | **Sập cả tiến trình server** | `return res.status(500).json(...)` |

**✅ Điểm làm rất tốt — `updateProduct`:**

```javascript
let query1 = "UPDATE SanPham SET tensp=?, soluong=?, idType=?, giaban=?";
if (req.file) {                      // ← chỉ khi CÓ ảnh mới
  query1 += ", hinhanh = ?";
  params1.push(req.file.filename);
}
```

Dựng câu SQL động để **giữ ảnh cũ** khi admin chỉ sửa tên/giá.
Cộng thêm **"upsert" thủ công**: `UPDATE` trước, nếu `affectedRows === 0` thì `INSERT` bù.

> ⚠️ Đối chiếu: `updateTinTuc` **không** làm vậy → sửa tiêu đề tin là **mất ảnh**.

---

### 📄 `api/Controller/UserFeaturesController.js` (175 dòng)

> **⭐ ĐÂY LÀ CONTROLLER VIẾT TỐT NHẤT DỰ ÁN — nên dùng làm ví dụ mẫu khi trình
> bày phần bảo mật.**

**Điểm khác biệt cốt lõi:** định danh bằng `req.user.idnguoidung` (**lấy từ token**)
chứ không phải từ `req.body`/`req.params`.

| Tính năng | Kỹ thuật đáng nêu |
|---|---|
| **Yêu thích** | `INSERT IGNORE` + `UNIQUE KEY(idnguoidung, idsp)` → thao tác **idempotent**, bấm nhiều lần không nhân đôi dữ liệu |
| **Voucher** | 4 vòng kiểm tra tuần tự; công thức trần giảm giá |
| **Bình luận** | Kẹp số sao 1–5; phân quyền theo quyền sở hữu bằng SQL |

**Công thức tính giảm giá:**

```
giam = round(tongtien × phantram / 100)
nếu giamtoida > 0  →  giam = min(giam, giamtoida)      ← chặn trần
tongtienSauGiam = max(0, tongtien − giam)              ← không cho âm
```

Ví dụ mã `NGOT20` (20%, trần 60.000đ, đơn tối thiểu 150.000đ):
- Đơn 200.000 → 20% = 40.000 → giảm **40.000** (chưa chạm trần)
- Đơn 500.000 → 20% = 100.000 → giảm **60.000** (bị chặn bởi trần)

**Kỹ thuật kẹp giá trị (clamp) cho số sao:**

```javascript
Math.min(5, Math.max(1, Number(sao) || 5))
//        ↑         ↑         ↑
//     ép trần   ép sàn   mặc định khi không phải số
```

Cột `sao` **luôn** nằm trong [1..5] dù client gửi gì.

**Phân quyền xóa bình luận — gộp kiểm tra và thực thi vào 1 truy vấn:**

```javascript
role === "Admin"
  ? "DELETE FROM BinhLuan WHERE idbinhluan = ?"
  : "DELETE FROM BinhLuan WHERE idbinhluan = ? AND idnguoidung = ?"
//                                            ↑ điều kiện sở hữu ghép thẳng vào SQL
// affectedRows === 0 → 403 Forbidden
```

An toàn hơn cách "SELECT kiểm tra chủ sở hữu rồi mới DELETE" (2 truy vấn, có
khe hở race condition).

---

## B3. FRONTEND — PHÂN TÍCH TỪNG FILE

### 📄 `src/api/axiosConfig.js` — cầu nối duy nhất

**Request interceptor** tự gắn token vào **mọi** request → không component nào
phải tự viết header.

> ⚠️ **Response interceptor hiện để trống** — đây là chỗ nên cải tiến:
> bắt lỗi 401 tại đây để **tự động đăng xuất tập trung**, thay vì để từng
> component tự kiểm tra `error.response?.status === 401` như hiện nay
> (đang lặp ở `Cart.jsx`, `ProductComments.jsx`...).

---

### 📄 `src/Context/CartContext.js` — ⭐ logic phức tạp nhất

Xem [Câu 9](#-câu-9--cùng-một-món-trà-sữa-khách-chọn-size-s-và-size-l-thì-giỏ-hàng-xử-lý-thế-nào) và [Câu 10](#-câu-10-giá-tiền-của-topping-được-cộng-vào-lúc-nào).

**Công thức kiểm tra tồn kho khi SỬA số lượng — chi tiết tinh tế:**

```javascript
const otherQty = totalQuantityOf(cart, product.idsp) - product.quantity;
//               tổng mọi biến thể                     trừ đi CHÍNH NÓ
if (otherQty + newQuantity > product.soluong) { /* chặn */ }
```

Phải trừ đi chính dòng đang sửa, nếu không sẽ **tính trùng và chặn oan**.

> Ví dụ: kho 10, đang có S:4 + L:3. Sửa L từ 3 → 6:
> `otherQty = 7 − 3 = 4`; `4 + 6 = 10 ≤ 10` → **hợp lệ** ✓
> (Nếu không trừ: `7 + 6 = 13 > 10` → chặn sai)

---

### 📄 `src/Components/Favorites/FavoritesContext.js` — cơ chế lai

```
CHƯA ĐĂNG NHẬP  →  localStorage           (khách vãng lai vẫn thả tim được)
ĐÃ ĐĂNG NHẬP    →  đồng bộ bảng Favorites (đổi máy vẫn còn danh sách)
```

**Kỹ thuật "cập nhật lạc quan" (optimistic update):** đổi giao diện **ngay**,
gọi API ngầm phía sau → trái tim đổi màu tức thì, cảm giác mượt.

**Mẫu "Null Object" trong `useFavorites()`:** nếu component render ngoài Provider,
trả về object rỗng có đủ hàm thay vì làm sập ứng dụng.

> ⚠️ **Hai hạn chế:**
> (a) API lỗi thì giao diện **không hoàn tác** — người dùng tưởng đã lưu
> (b) Đăng nhập thì danh sách local bị **ghi đè** bởi dữ liệu server, không gộp
> → khách thả tim 5 món rồi đăng nhập là **mất sạch**

---

### 📄 `src/Pages/ListProducts/ListProducts.jsx` — chuỗi xử lý 3 bước

```
products (toàn bộ)
   │ .filter()  ← từ khóa + danh mục + khoảng giá  (quan hệ VÀ)
   ▼
filtered
   │ .reduce() bằng Map  ← gom nhóm theo type_name
   ▼
sections  →  mỗi nhóm = 1 carousel cuộn ngang
```

**Vì sao dùng `Map` mà không dùng object `{}`?**
`Map` **giữ nguyên thứ tự chèn** → danh mục hiện đúng thứ tự sản phẩm trả về.

**Promise.all gọi 2 API song song:** mất `max(t1, t2)` thay vì `t1 + t2`.

> ⚠️ Tìm kiếm **chưa bỏ dấu tiếng Việt** — gõ "tra sua" không ra "Trà Sữa".
> Cải tiến: `.normalize("NFD").replace(/[̀-ͯ]/g, "")` ở cả 2 vế.

---

### 📄 `src/Pages/Detail/ProductDetail.jsx` — trộn 2 nguồn dữ liệu

```javascript
const newdata = { ...product, ...DetailProduct };
//                    ↑ router state    ↑ API /getDetailProduct
//              (tên, giá, ảnh)    (mô tả, thương hiệu)
```

**Ưu:** hiện tên/giá/ảnh **ngay**, không phải chờ API.

> ⚠️ **NHƯỢC ĐIỂM NGHIÊM TRỌNG — nên biết trước khi demo:**
> F5 hoặc dán link trực tiếp → `location.state = null` → dòng
> `const { product } = location.state` **ném lỗi** → **TRẮNG TRANG HOÀN TOÀN**.
> Link cũng không chia sẻ được.
>
> **Sửa nhanh (tránh trắng trang):**
> ```javascript
> const product = location.state?.product;
> if (!product) return <Navigate to="/list-products" replace />;
> ```
> **Sửa triệt để:** đổi route thành `/list-products/detail/:idsp`, lấy id từ
> `useParams()` rồi gọi API lấy đủ dữ liệu.

**Bảng giá size & topping đang hard-code trong file này**, không nằm trong CSDL
→ đổi giá phải sửa code, Admin không quản lý được.

---

### 📄 `src/Pages/Cart/Cart.jsx` — 4 khối logic

| Khối | Nội dung |
|---|---|
| ① Tính tiền | `tongtien` = Σ(giaban × quantity) → `thanhtien` = max(0, tongtien − giam) |
| ② Voucher | POST `/voucher/validate` |
| ③ Cổng đăng nhập | Chưa đăng nhập → `/Login` kèm `state: { from: "/cart" }` |
| ④ Gửi đơn | Validate → POST `/order` → `clearCart()` → `/Orders` |

**Giải thích regex số điện thoại `/^0\d{9}$/`:**

| Ký hiệu | Ý nghĩa |
|---|---|
| `^` | bắt đầu chuỗi |
| `0` | ký tự đầu bắt buộc là số 0 |
| `\d{9}` | đúng 9 chữ số tiếp theo |
| `$` | kết thúc chuỗi (không cho thừa ký tự) |

`"0912345678"` ✓ · `"912345678"` ✗ · `"0912 345 678"` ✗
Backend dùng **lại đúng regex này** → validate 2 tầng.

> ⚠️ **Code trùng lặp:** phép kiểm tra SĐT được viết **2 lần liên tiếp** — lần
> đầu báo bằng `alert()`, lần sau bằng `setOrderError()`. Lần thứ hai
> **không bao giờ chạy**. Lỗi này lặp lại y hệt ở `Profile.jsx`.

---

### 📄 `src/Pages/Profile/Profile.jsx` — 4 tầng validate

| Tầng | Nội dung |
|---|---|
| ① | Không được để trống bất kỳ trường nào |
| ② | Tuổi phải là **số nguyên** ≥ 1 (`Number.isInteger` chặn cả "25.5") |
| ③ | ⭐ **Tuổi phải KHỚP với ngày sinh** — ràng buộc chéo giữa 2 trường |
| ④ | SĐT đúng định dạng `/^0\d{9}$/` |

**Hàm `calculateAge` tính tuổi chính xác:**

```
2026 − 2000 = 26
NHƯNG sinh 20/12, hôm nay 07/08  →  chưa tới sinh nhật  →  tuổi thật = 25
```

Không chỉ lấy hiệu 2 năm mà còn xét đã qua sinh nhật năm nay chưa.

> ⚠️ **Cả 4 tầng chỉ có ở frontend.** Backend `updateProfile` nhận gì ghi nấy.
> ⚠️ Nhiều `console.log(formChangePassword)` đang **in mật khẩu thô ra console** — cần xóa.

---

### 📄 `src/Components/Common/imageUrl.js` — 2 nguồn ảnh

| Kiểu | Ví dụ giá trị cột `hinhanh` | Xử lý |
|---|---|---|
| URL đầy đủ (CDN) | `https://highlandscoffee.com.vn/.../TSV.jpg` | Dùng thẳng |
| Chỉ tên file (upload) | `1782640071934.png` | Ghép `http://localhost:3000/assets/` |

Nguồn 1 do `migration_sweet.sql` nạp, nguồn 2 do admin upload qua multer.
Không có hàm này thì mỗi component phải tự viết logic ghép chuỗi.

---

### 📄 `src/Pages/Admin/*` — mẫu chung

**Công thức phân trang (dùng ở AdminProducts và AdminNews):**

```javascript
indexOfLast  = currentPage * perPage;
indexOfFirst = indexOfLast - perPage;
current      = filteredData.slice(indexOfFirst, indexOfLast);
soNutTrang   = Math.ceil(filteredData.length / perPage);
```

**Chi tiết quan trọng:** `handleSearch` phải `setCurrentPage(1)` — nếu đang ở
trang 5 mà gõ từ khóa chỉ còn 2 kết quả, không reset thì bảng sẽ **trống trơn**.

**Bảng so sánh cách hiển thị đơn hàng:**

| | `Pages/Cart/Orders.jsx` (khách) | `Admin/Donhang/OrdersManagerment.jsx` |
|---|---|---|
| Cách hiển thị | Vẽ **cả 5 nhóm** cùng lúc | **Tab** — chỉ hiện 1 nhóm |
| Hành động | [Huỷ đơn] · [Đã nhận hàng] | [Xác nhận] · [Giao hàng] |
| Lấy dữ liệu | `/order/:name` (3 truy vấn) | `/getOrderAdmin` (JOIN + reduce) |

> ⚠️ **`AdminNews.jsx` là file nhiều lỗi nhất** — xem ghi chú chi tiết ngay
> trong file. Tóm tắt: sửa tin **mất ảnh**; `handleDelete` tham chiếu
> `editingNews` đang null; `showModalCreate(false)` gọi boolean như hàm;
> ô tìm kiếm bị comment nên **không hoạt động**.
> Rất may các lỗi đều rơi vào `catch` có gọi `fetchData()` nên chức năng vẫn chạy.

---

## B4. CƠ SỞ DỮ LIỆU — 9 BẢNG

### Bảng gốc (`database.sql`)

| # | Bảng | Khóa chính | Quan hệ |
|---|---|---|---|
| 1 | `Type` | idType | ← SanPham (1:N) |
| 2 | `SanPham` | idsp | → Type (N:1) · ← SanPhamChiTiet (1:1) |
| 3 | `SanPhamChiTiet` | idchitiet | → SanPham (`ON DELETE CASCADE`) |
| 4 | `User` | idnguoidung | ← DonHang, Favorites, BinhLuan |
| 5 | `TinTuc` | idTintuc | *(độc lập)* |
| 6 | `DonHang` | iddonhang | → User (`CASCADE`) · ← DonHangChiTiet (1:N) |
| 7 | `DonHangChiTiet` | iddonhangchitiet | → DonHang (`CASCADE`) |

### Bảng mở rộng (`migration_sweet.sql`)

| # | Bảng | Điểm đáng nêu |
|---|---|---|
| 8 | `Favorites` | ⭐ `UNIQUE KEY uq_user_product (idnguoidung, idsp)` — nền tảng cho `INSERT IGNORE` |
| 9 | `Voucher` | `giamtoida = 0` nghĩa là "không giới hạn" |
| 10 | `BinhLuan` | Có `KEY idx_binhluan_sp (idsp)` — chỉ mục tăng tốc truy vấn theo sản phẩm |

### ⚠️ Bẫy quan trọng về ràng buộc khóa ngoại

```
fk_sanpham_type  ON DELETE SET NULL
        ↓
Admin xóa 1 loại → các sản phẩm thuộc loại đó có idType = NULL
        ↓
/getProduct dùng INNER JOIN Type
        ↓
Những sản phẩm ấy BIẾN MẤT khỏi thực đơn khách hàng
(dữ liệu vẫn còn trong DB, trang admin vẫn thấy nhờ LEFT JOIN)
```

**Hai cách sửa:**
- **Nhanh:** đổi `/getProduct` sang `LEFT JOIN`
- **Chuẩn:** backend chặn xóa loại đang có sản phẩm sử dụng
  (`SELECT COUNT(*) FROM SanPham WHERE idType = ?`)

---

## B5. TỔNG HỢP ĐIỂM MẠNH / HẠN CHẾ

### ✅ NHỮNG ĐIỂM LÀM TỐT — nên chủ động khoe

| # | Điểm mạnh | Vị trí |
|---|---|---|
| 1 | **Chống SQL Injection triệt để** — 100% truy vấn dùng prepared statement `?` | Toàn bộ controller |
| 2 | **Hash mật khẩu bcrypt** 10 vòng salt, không lưu dạng thô | `register`, `postUsers` |
| 3 | **Phân quyền 2 tầng** FE (trải nghiệm) + BE (dữ liệu) | `ProtectedRoute` + `requireAdmin` |
| 4 | **Khóa tổ hợp cho biến thể giỏ hàng** — giải bài toán size/topping | `CartContext.buildKey` |
| 5 | **Snapshot dữ liệu đơn hàng** — hóa đơn cũ không đổi khi giá đổi | `DonHangChiTiet` |
| 6 | **Giữ ảnh cũ khi sửa sản phẩm** — dựng SQL động | `AdminController.updateProduct` |
| 7 | **`INSERT IGNORE` + UNIQUE** — thao tác yêu thích idempotent | `addFavorite` |
| 8 | **Phân quyền theo quyền sở hữu bằng SQL** — 1 truy vấn, không race condition | `deleteComment` |
| 9 | **Idle timeout + throttle 10s** — bảo mật phiên như ngân hàng điện tử | `useIdleTimeout` |
| 10 | **Interceptor tập trung** — không component nào phải tự gắn token | `axiosConfig` |
| 11 | **Cập nhật lạc quan** — giao diện phản hồi tức thì | `FavoritesContext`, `Orders` |
| 12 | **Validate 2 tầng** FE (nhanh) + BE (chốt chặn) | Mật khẩu, SĐT |

### ⚠️ HẠN CHẾ — nên trình bày thành "Hướng phát triển"

**Nhóm 1 — Bảo mật (ưu tiên cao nhất)**

| # | Vấn đề | Vị trí | Cách sửa |
|---|---|---|---|
| 1 | Server tin `tongtien` từ client → **thao túng giá** | `postOrder` | Server tự truy vấn giá và tính lại |
| 2 | Định danh bằng `ten` từ client → **xem được dữ liệu người khác** | `getProfile`, `getOrder` | Dùng `req.user.idnguoidung` |
| 3 | `getUsers` trả **hash mật khẩu** về trình duyệt | `AdminController` | Liệt kê cột, bỏ `password` |
| 4 | `updateUsers` **không hash** mật khẩu | `AdminController` | `bcrypt.hash()` trước UPDATE |
| 5 | `register` nhận `role` từ client | `ProductController` | Ép cứng `"Customer"` ở server |
| 6 | `PUT /order/:id` không kiểm tra quyền sở hữu đơn | `router.js` | Thêm `AND idnguoidung = ?` |
| 7 | `throw err` trong callback → **sập server** | `getUsers`, `updateUsers`, `deleteUsers` | `return res.status(500)...` |

**Nhóm 2 — Nghiệp vụ**

| # | Vấn đề | Cách sửa |
|---|---|---|
| 8 | **Trừ kho không hoạt động** (khớp theo tên đã bị đổi) | Thêm cột `idsp` vào `DonHangChiTiet` |
| 9 | Không có **transaction** khi đặt hàng | `beginTransaction` / `commit` / `rollback` |
| 10 | Voucher **dùng lại vô hạn lần** | Thêm bảng `VoucherSuDung` |
| 11 | Sửa tin tức **mất ảnh** | Dựng SQL động như `updateProduct` |
| 12 | Xóa loại làm sản phẩm **biến mất khỏi thực đơn** | `LEFT JOIN` hoặc chặn xóa |
| 13 | Không chặn **nhảy cóc trạng thái** đơn hàng | Bảng chuyển trạng thái hợp lệ ở server |

**Nhóm 3 — Chất lượng mã & trải nghiệm**

| # | Vấn đề | Cách sửa |
|---|---|---|
| 14 | `AuthContext` không được dùng → lỗi ở trang Yêu thích | Bỏ hẳn, hoặc dùng cho đúng |
| 15 | `ProductDetail` **trắng trang khi F5** | Đổi sang route có `:idsp` |
| 16 | `AdminLogin` gọi `localStorage.clear()` → **mất giỏ hàng** | Dùng `clearAuth()` |
| 17 | Không có route 404 | Thêm `{ path: "*", element: <NotFound/> }` |
| 18 | `AdminNews`: 4 lỗi (xem B3) | Viết lại `handleDelete`, bật lại ô tìm kiếm |
| 19 | Code trùng lặp (validate SĐT viết 2 lần) | Xóa khối thừa |
| 20 | `console.log` in **mật khẩu thô** | Xóa hết trước khi nộp |
| 21 | Dùng `alert()` cho mọi thông báo | Thay bằng toast |
| 22 | 1 kết nối MySQL, không phân trang API | `createPool` + phân trang server-side |

---

## B6. KỊCH BẢN DEMO AN TOÀN

> **Chạy theo đúng thứ tự này để tránh chạm vào các lỗi đã nêu.**

### Chuẩn bị

```bash
net start MySQL96
```

```bash
cd Food_Be && npm start
```

```bash
cd Food_FE && npm start
```

### Kịch bản 1 — Luồng khách hàng (5 phút)

| Bước | Thao tác | Điểm nhấn khi thuyết minh |
|---|---|---|
| 1 | Trang chủ → Thực đơn | Sản phẩm gom nhóm theo danh mục (Map giữ thứ tự) |
| 2 | Gõ tìm kiếm + chọn khoảng giá | Lọc client-side, **phản hồi tức thì không gọi lại server** |
| 3 | Bấm ♡ trên 2 sản phẩm | Badge Navbar tăng ngay — **sức mạnh của Context** |
| 4 | Vào chi tiết 1 món **(bấm từ danh sách, ĐỪNG F5)** | ⚠️ F5 sẽ trắng trang |
| 5 | Chọn size L + 2 topping | Giá cập nhật real-time nhờ `useMemo` |
| 6 | Thêm vào giỏ, quay lại chọn **cùng món size S** | ⭐ **Giỏ hàng tách thành 2 dòng riêng** — khoe `buildKey` |
| 7 | Vào giỏ, nhập mã `SWEET10` | Giảm 10%, trần 30.000đ |
| 8 | Bấm "Xác nhận đơn hàng" khi **chưa đăng nhập** | ⭐ Chuyển `/Login` rồi **tự quay lại giỏ** |
| 9 | Đăng nhập → điền SĐT sai `123` | Validate regex chặn ngay |
| 10 | Sửa SĐT đúng → Đặt hàng | Chuyển sang `/Orders`, đơn ở "Chờ xác nhận" |

### Kịch bản 2 — Luồng quản trị (4 phút)

| Bước | Thao tác | Điểm nhấn |
|---|---|---|
| 1 | `/adminLogin` **(mở tab ẩn danh)** | ⚠️ Tab thường sẽ mất giỏ hàng ở KB1 |
| 2 | Dashboard | 6 chỉ số từ **1 API duy nhất**, doanh thu chỉ tính đơn "Đã giao" |
| 3 | Quản lý đơn → tab "Chờ xác nhận" | Thấy đơn vừa đặt; **tên món kèm size/topping** |
| 4 | Bấm [Xác nhận] → [Giao hàng] | ⭐ Giải thích **mốc trừ kho** (và trung thực về lỗi khớp tên) |
| 5 | Quản lý sản phẩm → [Sửa] đổi **giá** (không đổi ảnh) | ⭐ **Ảnh vẫn còn** — khoe kỹ thuật SQL động |
| 6 | Quản lý tài khoản → [Xóa] | Modal xác nhận cho thao tác không hoàn tác |

### Kịch bản 3 — Chứng minh bảo mật (2 phút, gây ấn tượng mạnh)

| Bước | Thao tác | Kết quả |
|---|---|---|
| 1 | Mở tab ẩn danh, **F12 → Console** | |
| 2 | `localStorage.setItem("role","Admin")` <br> `localStorage.setItem("token","gia-mao")` | |
| 3 | Vào `/admin` | **Vào được giao diện** |
| 4 | Mở tab Network | ⭐ **Mọi API đều 401** — tất cả bảng **trống rỗng** |

**Câu kết luận:**
> "Frontend bảo vệ trải nghiệm, Backend bảo vệ dữ liệu. `role` trong
> localStorage sửa được, nhưng `role` trong payload đã ký của JWT thì không —
> sửa một ký tự là chữ ký hỏng ngay."

### ⛔ NHỮNG THAO TÁC CẦN TRÁNH KHI DEMO

| Thao tác | Hậu quả |
|---|---|
| **F5 ở trang chi tiết sản phẩm** | Trắng trang hoàn toàn |
| **Sửa tin tức** mà không chọn ảnh mới | Mất ảnh cũ |
| **Sửa mật khẩu** trong form quản lý tài khoản | Người dùng đó không đăng nhập được nữa |
| **Xóa một loại sản phẩm** | Sản phẩm thuộc loại đó biến mất khỏi thực đơn |
| **Bấm link "Đăng nhập quản trị viên"** khi đang có giỏ hàng | Mất sạch giỏ hàng |
| **Dùng chức năng "Thêm vào giỏ" ở trang Yêu thích** | Luôn bị đá về `/Login` (lỗi AuthContext) |

---

## 📌 BA CÂU TRẢ LỜI CẦN THUỘC LÒNG

> **1. Về bảo mật phân quyền**
> *"Frontend bảo vệ trải nghiệm, Backend bảo vệ dữ liệu. Sửa localStorage thì
> vào được giao diện admin nhưng mọi API đều trả 401, vì role thật nằm trong
> payload đã được ký của JWT — không thể giả mạo."*

> **2. Về giỏ hàng biến thể**
> *"Em dùng khóa tổ hợp `idsp|size|toppings` thay cho `idsp`. Toppings được
> `.sort()` trước khi ghép để thứ tự chọn không tạo ra dòng trùng, và `.slice()`
> để không sửa trực tiếp mảng gốc — giữ tính bất biến của React."*

> **3. Về thiết kế đơn hàng**
> *"`DonHangChiTiet` lưu bản sao tên và giá tại thời điểm mua, không chỉ lưu
> `idsp`. Nhờ vậy khi Admin đổi giá hay xóa sản phẩm, hóa đơn cũ vẫn phản ánh
> đúng lịch sử giao dịch — đây là nguyên tắc chung của mọi hệ thống thương mại
> điện tử."*

---

*Tài liệu đi kèm: mã nguồn đã được ghi chú chi tiết bằng tiếng Việt trực tiếp
trong từng file. Mở file lên là đọc được giải thích tại đúng vị trí dòng code.*
