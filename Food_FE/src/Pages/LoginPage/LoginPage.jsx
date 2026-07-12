import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import LoginForm from "../../Components/Login";
import SignUpForm from "../../Components/SignUpForm";

const LoginPage = () => {
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(location.pathname !== "/register");

  useEffect(() => {
    setIsLogin(location.pathname !== "/register");
  }, [location.pathname]);

  return (
    <div
  className="flex flex-col items-center justify-center min-h-screen md:py-2 bg-cover bg-center"
  style={{
    backgroundImage: 'url("hinhanhquan/ha5.jpg")',
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat"
  }}
>
      <main className="flex items-center w-full px-2 md:px-40">
        <div className="hidden md:inline-flex flex-col flex-1 space-y-6">
          <p className="text-6xl text-red-900 font-bold">MINH TRANG</p>
          
          <div className="space-y-0">
            <p className="font-medium text-lg leading-1 text-white">
              Một cú nhấp, ngàn hương vị đang chờ bạn. </p>
            <p className="font-medium text-lg leading-1 text-black">
              Sẵn sàng bùng nổ vị giác ngay hôm nay!</p>
          </div>
          
        </div>
        {/* Render LoginForm or SignUpForm based on isLogin state */}
        {isLogin ? (
          <LoginForm setIsLogin={setIsLogin} />
        ) : (
          <SignUpForm setIsLogin={setIsLogin} />
        )}
      </main>
    </div>
  );
};

export default LoginPage;
