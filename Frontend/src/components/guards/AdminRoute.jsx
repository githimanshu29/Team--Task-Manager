import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectIsAdmin } from "../../store/slices/authSlice";

const AdminRoute = () => {
  const isAdmin = useSelector(selectIsAdmin);

  if (!isAdmin) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold text-gray-800">Access Denied</h2>
        <p className="text-gray-600 mt-2">
          You need Administrator privileges to view this page.
        </p>
      </div>
    );
  }

  return <Outlet />;
};

export default AdminRoute;
