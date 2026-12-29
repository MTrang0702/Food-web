import axiosInstance from "../../api/axiosConfig";
import React, { useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { useNavigate } from "react-router-dom";
import { formatDate } from "../../Components/Common/finance";
// ============================================================================
// Profile.jsx — TRANG HỒ SƠ CÁ NHÂN (xem + sửa thông tin + đổi mật khẩu)
// ----------------------------------------------------------------------------
// GỒM 1 TRANG XEM + 2 MODAL (dùng thư viện @headlessui/react):
//   Modal A: cập nhật thông tin (giới tính, ngày sinh, SĐT, tuổi)
//   Modal B: đổi mật khẩu (mật khẩu cũ + mật khẩu mới)
//
// ⭐ LOGIC "ÉP HOÀN THIỆN HỒ SƠ" (đáng nêu khi báo cáo):
//   useEffect thứ 2 kiểm tra: nếu BẤT KỲ trường nào trong 4 trường
//   (gioitinh, ngaysinh, sdt, tuoi) đang NULL thì TỰ ĐỘNG bật modal cập nhật.
//   Người dùng mới đăng ký vào /profile lần đầu sẽ bị yêu cầu điền ngay.
//   ⚠️ Modal vẫn đóng được bằng nút X -> chỉ là "nhắc nhở", không bắt buộc thật.
//
// ⭐ BỐN TẦNG VALIDATE khi cập nhật thông tin (xem handleSubmit):
//   ① Không được để trống bất kỳ trường nào
//   ② Tuổi phải là SỐ NGUYÊN ≥ 1
//   ③ ⭐ Tuổi phải KHỚP với ngày sinh (dùng hàm calculateAge bên dưới)
//   ④ SĐT đúng định dạng /^0\d{9}$/
//   Tầng ③ là ràng buộc CHÉO giữa 2 trường — điểm hay của phần kiểm tra dữ liệu.
//   ⚠️ CẢ 4 TẦNG CHỈ CÓ Ở FRONTEND. Backend (updateProfile) nhận gì ghi nấy.
// ============================================================================

// ⭐ TÍNH TUỔI CHÍNH XÁC TỪ NGÀY SINH (dạng "YYYY-MM-DD")
//   KHÔNG chỉ lấy hiệu 2 năm, mà còn xét đã QUA SINH NHẬT NĂM NAY CHƯA:
//     - Tháng hiện tại < tháng sinh                        -> chưa tới sinh nhật
//     - Cùng tháng nhưng ngày hiện tại < ngày sinh         -> chưa tới sinh nhật
//     Cả 2 trường hợp đều phải TRỪ ĐI 1 tuổi.
//   Ví dụ: sinh 20/12/2000, hôm nay 07/08/2026
//          2026 − 2000 = 26, nhưng tháng 8 < tháng 12 -> tuổi thật là 25.
const calculateAge = (birthDateString) => {
  const birthDate = new Date(birthDateString);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
};
export default function Profile() {
  const navigate = useNavigate();
  const [dataprofile, setdataprofile] = useState();
  const [Error, setError] = useState("");
  const [modalUpdateProfile, setmodalUpdateProfile] = useState(false);
  const [modalUpdatePassword, setmmodalUpdatePassword] = useState(false);
  const [formData, setFormData] = useState({
    gioitinh: "",
    ngaysinh: "",
    sdt: "",
    tuoi: "",
  });
  const [formChangePassword, setformChangePassword] = useState({
    oldPassword: "",
    newPassword: "",
  });
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const Name = localStorage.getItem("Name");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get(`/getProfile`, {
          params: { Name: Name },
        });
        setdataprofile(response.data[0]);
      } catch (err) {
        setError(err);
      }
    };

    fetchData();
  }, [Name]);

  // ⭐ ÉP HOÀN THIỆN HỒ SƠ: thiếu bất kỳ trường nào -> tự bật modal cập nhật.
  // Effect này phụ thuộc [dataprofile] nên chỉ chạy SAU KHI API trả dữ liệu về.
  useEffect(() => {
    if (dataprofile) {
      if (
        dataprofile.gioitinh === null ||
        dataprofile.ngaysinh === null ||
        dataprofile.sdt === null ||
        dataprofile.tuoi === null
      ) {
        setmodalUpdateProfile(true);
      }
    }
  }, [dataprofile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevFormData) => ({
      ...prevFormData,
      [name]: value,
    }));
  };
  const handleChangePassword = (e) => {
    const { name, value } = e.target;
    setformChangePassword((prevFormData) => ({
      ...prevFormData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.gioitinh ||
      !formData.ngaysinh ||
      !formData.sdt ||
      !formData.tuoi
    ) {
      setError("Vui lòng điền đầy đủ thông tin.");
      return;
    } 
    // 1. Tuổi phải là số tự nhiên >= 1
  const tuoiNumber = Number(formData.tuoi);
  if (!Number.isInteger(tuoiNumber) || tuoiNumber < 1) {
    setError("Tuổi phải là số tự nhiên lớn hơn hoặc bằng 1.");
    return;
  }

  // ⭐ 2. RÀNG BUỘC CHÉO: tuổi nhập vào phải TRÙNG với tuổi tính từ ngày sinh.
  //    Chống dữ liệu mâu thuẫn kiểu "sinh 2005 mà khai 40 tuổi".
  //    Thông báo lỗi còn nêu luôn con số đúng để người dùng biết sửa thế nào.
  const calculatedAge = calculateAge(formData.ngaysinh);
  if (calculatedAge !== tuoiNumber) {
    setError(
      `Tuổi không khớp với ngày sinh (tuổi tính theo ngày sinh là ${calculatedAge}).`
    );
    return;
  }
  // 3. Kiểm tra định dạng số điện thoại
  const phoneRegex = /^0\d{9}$/;
  if (!phoneRegex.test(formData.sdt.trim())) {
    setError("Số điện thoại không hợp lệ (phải gồm 10 số và bắt đầu bằng số 0).");
    return;
  }

  setError("");
  console.log(formData);
  

    // ⚠️ KHỐI KIỂM TRA SĐT TRÙNG LẶP — giống hệt tầng ④ ở ngay phía trên
    //    (chỉ khác là không có .trim()). Không bao giờ chạy tới vì khối trên
    //    đã return khi sai. Nên xóa. Lỗi trùng lặp này lặp lại y hệt ở Cart.jsx.
    // Số điện thoại: bắt đầu bằng số 0 và đủ 10 chữ số
    if (!/^0\d{9}$/.test(formData.sdt)) {
      setError("Số điện thoại không hợp lệ (phải gồm 10 số và bắt đầu bằng số 0).");
      return;
    }
    console.log(formData); // ⚠️ console.log sót lại, nên bỏ khi nộp bài
    try {
      const Name = localStorage.getItem("Name");

      await axiosInstance.post("/updateProfile", {
        formData,
        Name,
      });

      // Cập nhật lạc quan: trộn dữ liệu vừa nhập vào state hiện có, không gọi
      // lại /getProfile -> thông tin trên trang đổi ngay lập tức.
      // Cập nhật dữ liệu trên client
      setdataprofile((prevData) => ({
        ...prevData,
        ...formData,
      }));

      setmodalUpdateProfile(false); // đóng modal
    } catch (err) {
      setError(
        err.response?.data?.message || "Đã xảy ra lỗi, vui lòng thử lại."
      );
    }
  };

  // ==========================================================================
  // ĐỔI MẬT KHẨU — BA TẦNG KIỂM TRA TRƯỚC KHI GỬI
  //   ① Không được để trống mật khẩu cũ / mới
  //   ② Mật khẩu mới phải KHÁC mật khẩu cũ
  //   ③ Mật khẩu mới đạt quy tắc: ≥ 8 ký tự, có cả chữ và số
  //      (quy tắc này lặp lại lần thứ 3 trong dự án — xem SignUpForm.jsx)
  // Sau đó server còn xác thực lại mật khẩu cũ bằng bcrypt.compare
  // (ProductController.updatepassword) -> tổng cộng 4 lớp bảo vệ.
  //
  // ⚠️ Đổi mật khẩu thành công KHÔNG đăng xuất và KHÔNG cấp token mới.
  //    Token cũ vẫn dùng được suốt 7 ngày. Thực tế nên buộc đăng nhập lại.
  // ⚠️ Nhiều console.log(formChangePassword) đang IN MẬT KHẨU THÔ ra console —
  //    phải xóa trước khi nộp/triển khai.
  // ==========================================================================
  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    console.log(formChangePassword); // ⚠️ in mật khẩu ra console — cần xóa
    if (!formChangePassword.oldPassword || !formChangePassword.newPassword) {
      setError("Vui lòng điền đầy đủ thông tin.");
      console.log("Vui lòng điền đầy đủ thông tin.");
      return;
    } else {
      setError("");
    }

    if (formChangePassword.oldPassword === formChangePassword.newPassword) {
      setError("Mật khẩu mới phải khác mật khẩu cũ.");
      console.log("Mật khẩu mới phải khác mật khẩu cũ.");
      return;
    } else {
      setError("");
    }

    if (
      formChangePassword.newPassword.length < 8 ||
      !/[a-zA-Z]/.test(formChangePassword.newPassword) ||
      !/[0-9]/.test(formChangePassword.newPassword)
    ) {
      setError("Mật khẩu mới phải có ít nhất 8 ký tự, bao gồm cả chữ và số.");
      return;
    } else {
      setError("");
    }

    console.log(formChangePassword);
    try {
      const Name = localStorage.getItem("Name");
      const newPassword = formChangePassword.newPassword;
      const oldPassword = formChangePassword.oldPassword;
      await axiosInstance.post("/updatepassword", { Name, oldPassword, newPassword });
      setmmodalUpdatePassword(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "Đã xảy ra lỗi, vui lòng thử lại."
      );
    }
  };

  return (
    <div>
      <main
        className="profile-page bg-center bg-cover"
        style={{ backgroundImage: "url('/profile-bg.svg')" }}
      >
        <section className="relative block" style={{ height: "320px" }}></section>
        <section className="relative py-16">
          <div className="container mx-auto px-4">
            <div className="relative flex flex-col min-w-0 break-words bg-[#faf6ee] w-full mb-6 shadow-xl rounded-lg -mt-64">
              <div className="px-6">
                <div className="flex justify-center">
                  <img
                    alt="Avatar người dùng"
                    src="/pet.png"
                    className="shadow-xl rounded-full border-4 border-white bg-white object-cover h-[150px] w-[150px] -mt-24"
                  />
                </div>
                <div className="text-center mt-6">
                  <h3 className="text-4xl font-semibold leading-normal mb-6 text-gray-800">
                    {Name}
                  </h3>
                  <div className="max-w-md mx-auto flex flex-col divide-y divide-gray-200 text-left">
                    <div className="flex items-center py-3 text-gray-700">
                      <i className="fas fa-birthday-cake mr-3 text-lg text-gray-500 w-5 text-center"></i>
                      <span className="font-semibold w-36">Tuổi:</span>
                      <span className="flex-1">{dataprofile && dataprofile.tuoi}</span>
                    </div>
                    <div className="flex items-center py-3 text-gray-700">
                      <i className="fas fa-university mr-3 text-lg text-gray-500 w-5 text-center"></i>
                      <span className="font-semibold w-36">Ngày sinh:</span>
                      <span className="flex-1">
                        {dataprofile && formatDate(dataprofile.ngaysinh)}
                      </span>
                    </div>
                    <div className="flex items-center py-3 text-gray-700">
                      <i className="fas fa-venus-mars mr-3 text-lg text-gray-500 w-5 text-center"></i>
                      <span className="font-semibold w-36">Giới tính:</span>
                      <span className="flex-1">{dataprofile && dataprofile.gioitinh}</span>
                    </div>
                    <div className="flex items-center py-3 text-gray-700">
                      <i className="fas fa-briefcase mr-3 text-lg text-gray-500 w-5 text-center"></i>
                      <span className="font-semibold w-36">Số điện thoại:</span>
                      <span className="flex-1">{dataprofile && dataprofile.sdt}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-10 py-10 border-t border-gray-300 text-center">
                  <div className="flex flex-wrap justify-center gap-3">
                    <div className="w-full lg:w-auto px-4">
                      <button
                        onClick={() => setmodalUpdateProfile(true)}
                        className="py-2.5 px-8 rounded-lg border border-orange-600 bg-white text-orange-600 shadow-md transition duration-200 ease-in hover:bg-orange-600 hover:text-white"
                      >
                        Cập nhật thông tin
                      </button>
                    </div>
                    <div className="w-full lg:w-auto px-4">
                      <button
                        onClick={() => navigate("/Orders")}
                        className="py-2.5 px-8 rounded-lg border border-orange-600 bg-white text-orange-600 shadow-md transition duration-200 ease-in hover:bg-orange-600 hover:text-white"
                      >
                        Xem đơn hàng
                      </button>
                    </div>
                    <div className="w-full lg:w-auto px-4">
                      <button
                        onClick={() => setmmodalUpdatePassword(true)}
                        className="py-2.5 px-8 rounded-lg border border-orange-600 bg-white text-orange-600 shadow-md hover:text-white hover:bg-orange-600 transition duration-200 ease-in"
                      >
                        Đổi mật khẩu
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Transition appear show={modalUpdatePassword} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10"
          onClose={() => setmmodalUpdatePassword(false)}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black bg-opacity-25" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900"
                  >
                    Cập nhật mật khẩu
                  </Dialog.Title>
                  <form onSubmit={handleChangePasswordSubmit}>
                    <div className="mt-2">
                      <label
                        htmlFor="oldPassword"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Mật khẩu cũ
                      </label>
                      <div className="relative">
                       <input
                         type={showOldPassword ? "text" : "password"}
                         name="oldPassword"
                         value={formChangePassword.oldPassword}
                         onChange={handleChangePassword}
                         className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md py-2 px-4 pr-12"
                       />
                       <button
                         type="button"
                         onClick={() => setShowOldPassword(!showOldPassword)}
                         className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500"
                       >
                         {showOldPassword ? "Ẩn" : "Hiện"}
                       </button>
                     </div>
                    </div> 
                    <div className="mt-2">
                      <label
                        htmlFor="newPassword"
                        className="block text-sm font-medium text-gray-700"
                      >  
                        Mật khẩu mới
                      </label>
                      <div className="relative">
                       <input
                         type={showNewPassword ? "text" : "password"}
                         name="newPassword"
                         value={formChangePassword.newPassword}
                         onChange={handleChangePassword}
                         className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md py-2 px-4 pr-12"
                        />
                        <button
                         type="button"
                         onClick={() => setShowNewPassword(!showNewPassword)}
                         className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500"
                         >
                         {showNewPassword ? "Ẩn" : "Hiện"}
                       </button>
                      </div>
                    </div>  
                    <div className="mt-4"> 
                      <button
                        type="submit"
                        className="inline-flex justify-center rounded-md border border-transparent bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                      >
                        Cập nhật
                      </button>
                    </div>
                    <div className="mt-4 text-[#f92424]">{Error}</div>
                  </form>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>

      <Transition appear show={modalUpdateProfile} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10"
          onClose={() => setmodalUpdateProfile(false)}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black bg-opacity-25" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900"
                  >
                    Cập nhật thông tin
                  </Dialog.Title>
                  <form onSubmit={handleSubmit}>
                    <select
                      id="gioitinh"
                      name="gioitinh"
                      value={formData.gioitinh}
                      onChange={handleChange}
                      className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md py-2 px-4"
                    >
                      <option value="" disabled>
                        Chọn giới tính
                      </option>
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                      <option value="Khác">Khác</option>
                    </select>
                    <div className="mt-2">
                      <label
                        htmlFor="ngaysinh"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Ngày sinh
                      </label>
                      <input
                        type="date"
                        name="ngaysinh"
                        value={formData.ngaysinh}
                        onChange={handleChange}
                        className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md py-2 px-4"
                      />
                    </div>
                    <div className="mt-2">
                      <label
                        htmlFor="sdt"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Số điện thoại
                      </label>
                      <input
                        type="text"
                        name="sdt"
                        value={formData.sdt}
                        onChange={handleChange}
                        className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md py-2 px-4"
                      />
                    </div>
                    <div className="mt-2">
                      <label
                        htmlFor="tuoi"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Tuổi
                      </label>
                      <input
                        type="number"
                        name="tuoi"
                        value={formData.tuoi}
                        onChange={handleChange}
                        className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md py-2 px-4"
                      />
                    </div>
                    <div className="mt-4">
                      <button
                        type="submit"
                        className="inline-flex justify-center rounded-md border border-transparent bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                      >
                        Cập nhật
                      </button>
                    </div>
                    <div className="mt-4 text-[#f92424]">{Error}</div>
                  </form>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
}
