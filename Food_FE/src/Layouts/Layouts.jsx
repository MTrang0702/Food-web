import React, { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Navbar from "./Sections/Navbar";
import Footer from "./Sections/Footer";
import ScrollTopButton from "../Components/Common/ScrollTopButton";

export default function PageLayout() {
  const { pathname } = useLocation();

  // Cuộn lên đầu trang mỗi khi route đổi
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
      <ScrollTopButton />
    </>
  );
}