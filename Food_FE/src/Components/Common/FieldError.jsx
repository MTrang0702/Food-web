import React from "react";

// Dòng báo lỗi đặt ngay dưới một ô nhập. Không có lỗi thì không vẽ gì.
export default function FieldError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-red-600 text-sm mt-1 text-left">
      {message}
    </p>
  );
}
