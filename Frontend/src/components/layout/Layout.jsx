import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const Layout = () => {
  return (
    <div className="bg-gray-50 min-h-screen">
      <Navbar />
      <Sidebar />
      <div className="p-4 sm:ml-64 pt-20">
        {/* Outlet is where the nested routes render their content */}
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;
