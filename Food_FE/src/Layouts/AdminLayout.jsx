import React from "react";
import { Outlet } from "react-router-dom";

import SideBarAdmin from "./Sections/SideBarAdmin";

export default function AdminLayout() {
  return (
    <main className="min-h-screen bg-highlands-cream flex">
      <SideBarAdmin />
      <div className="flex-1 p-6">
        <Outlet />
      </div>
    </main>
  );
}
