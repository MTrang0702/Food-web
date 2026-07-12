import React from "react";
import { Outlet } from "react-router-dom";

import SideBarAdmin from "./Sections/SideBarAdmin";

export default function AdminLayout() {
  return (
    <main className="min-h-screen bg-[#F2E7D6] flex">
      <SideBarAdmin />
      <div className="flex-1">
        <Outlet />
      </div>
    </main>
  );
}
