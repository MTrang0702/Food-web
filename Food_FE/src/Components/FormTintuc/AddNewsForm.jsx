import axiosInstance from "../../api/axiosConfig";
import React, { useState } from "react";
import FieldError from "../Common/FieldError";
import { hasErrors, validateNews } from "../../utils/validate";

const AddNewsForm = ({ setNews, setFilteredNews, onUpdate }) => {
  const [newNews, setNewNews] = useState({
    name: "",
    day: "",
    hour: "",
    hinhanh: null,
  });

  const [errors, setErrors] = useState({}); // lỗi của từng ô, hiển thị dưới ô đó

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewNews({
      ...newNews,
      [name]: value,
    });
    setErrors({ ...errors, [name]: "" });
  };

  const handleFileChange = (e) => {
    setNewNews({
      ...newNews,
      hinhanh: e.target.files[0],
    });
    setErrors({ ...errors, hinhanh: "" });
  };

  const handleSubmitAdd = async (e) => {
    e.preventDefault();
    const newErrors = validateNews(newNews, { requireImage: true });
    setErrors(newErrors);
    if (hasErrors(newErrors)) return;

    const formData = new FormData();
    formData.append("name", newNews.name);
    formData.append("day", newNews.day);
    formData.append("hour", newNews.hour);
    formData.append("hinhanh", newNews.hinhanh);

    try {
      const response = await axiosInstance.post("/Tintuc", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      const addedNews = response.data;
      setNews((prevNews) => [...prevNews, addedNews]);
      setFilteredNews((prevNews) => [...prevNews, addedNews]);
      onUpdate();
    } catch (error) {
      console.error("Error adding news:", error);
      onUpdate();
    }
  };

  return (
    <div className="fixed top-0 left-0 w-full h-full flex items-center justify-center bg-gray-800 bg-opacity-50">
      <div className="bg-white p-8 rounded-md shadow-md w-full md:w-4/5 lg:w-3/4 xl:w-2/3">
        <h2 className="text-lg font-medium mb-4">Thêm tin tức mới</h2>
        <form onSubmit={handleSubmitAdd} noValidate>
          <div className="mb-4">
            <label
              htmlFor="addName"
              className="block text-sm font-medium text-gray-700"
            >
              Tên tin tức
            </label>
            <input
              type="text"
              id="addName"
              name="name"
              value={newNews.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:border-blue-400"
            />
            <FieldError message={errors.name} />
          </div>
          <div className="mb-4">
            <label
              htmlFor="addDay"
              className="block text-sm font-medium text-gray-700"
            >
              Ngày
            </label>
            <input
              type="date"
              id="addDay"
              name="day"
              value={newNews.day}
              onChange={handleInputChange}
              className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:border-blue-400"
            />
            <FieldError message={errors.day} />
          </div>
          <div className="mb-4">
            <label
              htmlFor="addHour"
              className="block text-sm font-medium text-gray-700"
            >
              Giờ
            </label>
            <input
              type="time"
              id="addHour"
              name="hour"
              value={newNews.hour}
              onChange={handleInputChange}
              className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:border-blue-400"
            />
            <FieldError message={errors.hour} />
          </div>
          <div className="mb-4">
            <label
              htmlFor="addImage"
              className="block text-sm font-medium text-gray-700"
            >
              Ảnh
            </label>
            <input
              type="file"
              id="addImage"
              name="hinhanh"
              onChange={handleFileChange}
              className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:border-blue-400"
              accept="image/*"
            />
            <FieldError message={errors.hinhanh} />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-orange-600 text-white py-2 px-4 rounded-md font-bold shadow-md mr-2 transition-colors hover:bg-orange-700"
            >
              Thêm tin tức
            </button>
            <button
              type="button"
              className="bg-white border border-gray-300 text-gray-700 py-2 px-4 rounded-md font-bold transition-colors hover:bg-gray-100"
              onClick={() => onUpdate()}
            >
              Hủy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddNewsForm;
