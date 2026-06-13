import React, { useState, createContext, useContext, useEffect } from "react";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

// Khóa duy nhất cho 1 dòng giỏ hàng: cùng sản phẩm nhưng khác size/topping là dòng khác
const buildKey = (idsp, size, toppings) =>
  `${idsp}|${size || "M"}|${(toppings || []).slice().sort().join(",")}`;

export const CartProvider = ({ children }) => {
  const initialCart = JSON.parse(localStorage.getItem("cart")) || [];
  // Đảm bảo cart cũ (chưa có key) vẫn hoạt động
  const normalized = initialCart.map((item) =>
    item.key ? item : { ...item, key: buildKey(item.idsp, item.size, item.toppings) }
  );
  const [cart, setCart] = useState(normalized);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Tổng số lượng của 1 sản phẩm trong giỏ (mọi biến thể size/topping)
  const totalQuantityOf = (currentCart, idsp) =>
    currentCart
      .filter((item) => item.idsp === idsp)
      .reduce((sum, item) => sum + item.quantity, 0);

  /**
   * Thêm vào giỏ với tùy chọn.
   * options: { size, toppings: [{name, price}] dạng tên, extraPrice, note, quantity }
   */
  const addItem = (product, options = {}) => {
    const { idsp, hinhanh, tensp, giaban, soluong } = product;
    const quantity = options.quantity || 1;
    const size = options.size || "M";
    const toppings = options.toppings || [];
    const extraPrice = options.extraPrice || 0;
    const note = options.note || "";

    if (quantity <= 0) return;

    setCart((prev) => {
      if (totalQuantityOf(prev, idsp) + quantity > soluong) {
        alert("Bạn không thể mua quá số lượng của cửa hàng");
        return prev;
      }

      const key = buildKey(idsp, size, toppings);
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + quantity, note: note || item.note }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          idsp,
          hinhanh,
          tensp,
          giaban: Number(giaban) + extraPrice, // đơn giá đã gồm size/topping
          basePrice: Number(giaban),
          size,
          toppings,
          note,
          soluong,
          quantity,
        },
      ];
    });
  };

  // Giữ API cũ để các trang khác không phải sửa
  const addToCart = (product) => addItem(product, { quantity: 1 });
  const addDetailToCart = (product, quantity, options = {}) =>
    addItem(product, { ...options, quantity });

  const updateQuantity = (key, newQuantity) => {
    const product = cart.find((item) => item.key === key);
    if (!product) return;

    if (newQuantity <= 0) {
      removeFromCart(key);
      return;
    }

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

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setCart([]);
  };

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
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
