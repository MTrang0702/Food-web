// ============================================================================
// CartContext.js — ⭐ QUẢN LÝ GIỎ HÀNG (logic phức tạp nhất phía frontend)
// ----------------------------------------------------------------------------
// TẠI SAO DÙNG CONTEXT? Giỏ hàng cần được đọc/ghi ở RẤT NHIỀU nơi cách xa nhau
// trong cây component: Navbar (badge số lượng), ListProducts (+Giỏ),
// ProductDetail (thêm kèm size/topping), Cart (sửa/xóa), Favorites.
// Nếu truyền bằng props thì phải xuyên qua hàng chục tầng ("prop drilling").
// Context = kho dữ liệu dùng chung, component nào cần thì gọi useCart().
//
// ⭐ VẤN ĐỀ CỐT LÕI FILE NÀY GIẢI QUYẾT — "BIẾN THỂ SẢN PHẨM":
//   Cùng 1 món "Trà Sữa Matcha" nhưng:
//     Size M + trân châu  →  49.000 + 6.000 + 8.000 = 63.000đ
//     Size S không topping →  49.000đ
//   Hai thứ này PHẢI là 2 dòng riêng trong giỏ, không được cộng gộp.
//   Nếu chỉ dùng `idsp` làm khóa thì chúng sẽ bị gộp sai.
//
//   GIẢI PHÁP: hàm buildKey() sinh ra một KHÓA TỔ HỢP.
//
// LƯU TRỮ: đồng bộ xuống localStorage nên F5 hay tắt trình duyệt giỏ vẫn còn.
// Giỏ hàng KHÔNG lưu ở server -> giỏ của mỗi máy là riêng biệt, không đồng bộ
// giữa điện thoại và máy tính. (Khác với Favorites — cái đó có đồng bộ server.)
// ============================================================================

import React, {
  useState,
  createContext,
  useCallback,
  useContext,
  useEffect,
} from "react";
import axiosInstance from "../api/axiosConfig";

const CartContext = createContext();

// Hook rút gọn: component chỉ cần `const { cart, addToCart } = useCart()`
export const useCart = () => useContext(CartContext);

// ⭐ HÀM SINH KHÓA TỔ HỢP — trái tim của cơ chế biến thể
//   Ví dụ: buildKey(7, "M", ["Kem cheese","Trân châu"])
//        → "7|M|Kem cheese,Trân châu"
//
//   Vì sao phải .slice().sort() trước khi join?
//     - .sort()  : chọn topping theo thứ tự [A,B] hay [B,A] đều ra CÙNG một khóa
//                  -> tránh tạo 2 dòng trùng nội dung trong giỏ.
//     - .slice() : tạo BẢN SAO trước khi sort, vì .sort() sửa trực tiếp mảng gốc
//                  -> nếu thiếu sẽ vô tình làm thay đổi state (vi phạm tính bất biến của React).
const buildKey = (idsp, size, toppings) =>
  `${idsp}|${size || "M"}|${(toppings || []).slice().sort().join(",")}`;

export const CartProvider = ({ children }) => {
  // --- KHỞI TẠO: đọc giỏ hàng đã lưu từ lần truy cập trước ------------------
  const initialCart = JSON.parse(localStorage.getItem("cart")) || [];
  // Xử lý TƯƠNG THÍCH NGƯỢC: giỏ hàng lưu từ phiên bản cũ (trước khi có
  // size/topping) chưa có trường `key`. Bổ sung key cho chúng để không vỡ code.
  // Đảm bảo cart cũ (chưa có key) vẫn hoạt động
  const normalized = initialCart.map((item) =>
    item.key ? item : { ...item, key: buildKey(item.idsp, item.size, item.toppings) }
  );
  const [cart, setCart] = useState(normalized);

  // --- BẢNG GIÁ SIZE & TOPPING (lấy từ database, admin sửa được) ------------
  // sizes xếp theo giá tăng dần -> sizes[0] là size mặc định (rẻ nhất).
  const [menuOptions, setMenuOptions] = useState({ sizes: [], toppings: [] });
  const loadMenuOptions = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/menu-options");
      setMenuOptions(response.data);
    } catch (error) {
      console.error("Lỗi tải bảng giá size, topping:", error);
    }
  }, []);
  useEffect(() => {
    loadMenuOptions();
  }, [loadMenuOptions]);

  // --- TỰ ĐỘNG LƯU: mỗi khi `cart` đổi thì ghi lại xuống localStorage -------
  // Nhờ effect này, KHÔNG hàm nào (addItem/updateQuantity/removeFromCart...)
  // phải tự nhớ ghi localStorage — chỉ cần setCart là xong.
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Đếm tổng số lượng của 1 sản phẩm trên TẤT CẢ biến thể của nó.
  // Dùng để kiểm tra tồn kho: mua 2 ly size S + 3 ly size L = đã lấy 5 khỏi kho,
  // phải tính gộp chứ không tính riêng từng dòng.
  // Tổng số lượng của 1 sản phẩm trong giỏ (mọi biến thể size/topping)
  const totalQuantityOf = (currentCart, idsp) =>
    currentCart
      .filter((item) => item.idsp === idsp)
      .reduce((sum, item) => sum + item.quantity, 0);

  /**
   * ⭐ HÀM TRUNG TÂM: THÊM SẢN PHẨM VÀO GIỎ
   *
   * BỐN BƯỚC XỬ LÝ:
   *   ① Đọc tùy chọn, gán giá trị mặc định (size "S", quantity 1...)
   *   ② KIỂM TRA TỒN KHO: tổng đã có trong giỏ + số thêm mới > soluong ? -> chặn
   *   ③ Sinh khóa tổ hợp rồi TÌM dòng trùng khóa
   *        - Trùng  -> chỉ CỘNG DỒN quantity (không tạo dòng mới)
   *        - Chưa có-> tạo dòng mới ở cuối mảng
   *
   * ⭐ ĐIỂM CẦN GIẢI THÍCH KHI BÁO CÁO — LƯU 2 LOẠI GIÁ:
   *      giaban    = giá gốc + extraPrice  (ĐƠN GIÁ THỰC TẾ để nhân với quantity)
   *      basePrice = giá gốc               (giữ lại để tham chiếu/hiển thị)
   *   Nhờ gộp phụ phí vào `giaban`, mọi nơi tính tiền chỉ cần
   *   `giaban * quantity` mà không phải cộng lại topping — logic tính tiền
   *   ở Cart.jsx, ProductDetail.jsx và cả backend đều nhất quán.
   *
   * ⚠️ Dùng alert() để báo vượt kho là chưa đẹp về UX (chặn cả trình duyệt);
   *    nên thay bằng toast/thông báo trong giao diện.
   * ⚠️ `soluong` được chụp lại (snapshot) lúc thêm vào giỏ. Nếu để giỏ vài ngày
   *    rồi mới đặt, con số này có thể đã lỗi thời so với kho thật.
   *
   * options: { size, toppings: [{name, price}] dạng tên, extraPrice, note, quantity }
   */
  const addItem = (product, options = {}) => {
    const { idsp, hinhanh, tensp, giaban, soluong } = product;
    const quantity = options.quantity || 1;
    const size = options.size || "S";
    const toppings = options.toppings || [];
    const extraPrice = options.extraPrice || 0;
    const note = options.note || "";

    if (quantity <= 0) return;

    // Dùng dạng hàm setCart(prev => ...) thay vì setCart(giá trị mới):
    // đảm bảo luôn đọc được state MỚI NHẤT, tránh sai sót khi người dùng
    // bấm "+ Giỏ" liên tục nhiều lần trong cùng một chu kỳ render.
    setCart((prev) => {
      // BƯỚC ②: chặn mua vượt tồn kho (tính gộp mọi biến thể của cùng sản phẩm)
      if (totalQuantityOf(prev, idsp) + quantity > soluong) {
        alert("Bạn không thể mua quá số lượng của cửa hàng");
        return prev; // trả nguyên state cũ = không thay đổi gì
      }

      // BƯỚC ③: tìm dòng có CÙNG khóa tổ hợp (cùng món + cùng size + cùng topping)
      const key = buildKey(idsp, size, toppings);
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        // Đã có -> cộng dồn số lượng, KHÔNG đẩy thêm dòng mới
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + quantity, note: note || item.note }
            : item
        );
      }
      // Chưa có -> tạo dòng giỏ hàng mới
      return [
        ...prev,
        {
          key, // khóa tổ hợp, dùng làm React key và để tìm/xóa/sửa
          idsp, // id gốc, dùng để kiểm tra tồn kho gộp
          hinhanh,
          tensp,
          giaban: Number(giaban) + extraPrice, // ⭐ đơn giá ĐÃ GỒM size + topping
          basePrice: Number(giaban), // giá gốc, giữ để tham chiếu
          size,
          toppings,
          note,
          soluong,
          quantity,
        },
      ];
    });
  };

  // --- HAI HÀM BỌC NGOÀI (wrapper) -----------------------------------------
  // Cả 2 đều gọi addItem, chỉ khác cách truyền tham số:
  //   addToCart       : dùng ở trang danh sách (ListProducts, Favorites) —
  //                     thêm nhanh 1 món, size rẻ nhất, không topping
  //   addDetailToCart : dùng ở trang chi tiết — kèm size/topping/ghi chú
  // Giữ tên hàm cũ để các trang viết từ trước không phải sửa lại (backward compatible).
  // Giữ API cũ để các trang khác không phải sửa
  const addToCart = (product) =>
    addItem(product, {
      quantity: 1,
      size: menuOptions.sizes[0]?.ten,
      extraPrice: menuOptions.sizes[0]?.gia,
    });
  const addDetailToCart = (product, quantity, options = {}) =>
    addItem(product, { ...options, quantity });

  // --- SỬA SỐ LƯỢNG (nút − / + ở trang Cart) --------------------------------
  const updateQuantity = (key, newQuantity) => {
    const product = cart.find((item) => item.key === key);
    if (!product) return;

    // Giảm xuống 0 (hoặc âm) = xóa hẳn dòng khỏi giỏ
    if (newQuantity <= 0) {
      removeFromCart(key);
      return;
    }

    // ⭐ CÔNG THỨC KIỂM TRA TỒN KHO KHI SỬA (khác lúc thêm mới):
    //   otherQty = tổng số lượng của sản phẩm này ở CÁC BIẾN THỂ KHÁC
    //            = (tổng tất cả) − (số lượng của chính dòng đang sửa)
    //   Phải trừ đi chính nó, nếu không sẽ tính trùng và chặn oan người dùng.
    //   Ví dụ: kho 10, đang có S:4 + L:3. Sửa L từ 3 lên 6:
    //          otherQty = 7 − 3 = 4;  4 + 6 = 10 ≤ 10  -> hợp lệ ✓
    const otherQty = totalQuantityOf(cart, product.idsp) - product.quantity;
    if (product.soluong && otherQty + newQuantity > product.soluong) {
      alert("Bạn không thể mua quá số lượng của cửa hàng");
      return;
    }

    setCart((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  // Xóa 1 dòng theo khóa tổ hợp (không phải theo idsp — vì 1 món có nhiều dòng)
  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  // Dọn sạch giỏ. Gọi ở Cart.jsx NGAY SAU KHI đặt hàng thành công.
  const clearCart = () => {
    setCart([]);
  };

  // ⚠️ HÀM RỖNG — DEAD CODE. Được export ra context nhưng không component nào
  //    gọi tới, và bản thân nó cũng không làm gì. Nên xóa để code gọn hơn.
  const confirmCart = () => {};

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        addDetailToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        confirmCart,
        menuOptions,
        loadMenuOptions,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
