import React from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  selectCurrentUser,
  selectIsAdmin,
} from "../../store/slices/authSlice";
import Badge from "../ui/Badge";
import { useLogoutMutation } from "../../store/services/authApi";
import { projectApi } from "../../store/services/projectApi";
import { taskApi } from "../../store/services/taskApi";
import { dashboardApi } from "../../store/services/dashboardApi";
import { useNavigate } from "react-router-dom";
import { logout as clearAuth } from "../../store/slices/authSlice";

const Navbar = () => {
  const user = useSelector(selectCurrentUser);
  const isAdmin = useSelector(selectIsAdmin);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logoutApi] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      // Call the backend to clear the httpOnly cookie
      await logoutApi().unwrap();
    } catch (err) {
      console.error("Logout failed", err);
    } finally {
      // Clear all RTK Query caches to prevent data leaking between users on the same machine
      dispatch(projectApi.util.resetApiState());
      dispatch(taskApi.util.resetApiState());
      dispatch(dashboardApi.util.resetApiState());

      // Always clear local state even if server call fails
      dispatch(clearAuth());
      navigate("/login");
    }
  };

  return (
    <nav className="bg-white border-b border-gray-200 fixed z-30 w-full">
      <div className="px-3 py-3 lg:px-5 lg:pl-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-start">
            <span className="text-xl font-bold sm:text-2xl whitespace-nowrap text-indigo-600 ml-2">
              Team Task Manager
            </span>
          </div>
          <div className="flex items-center gap-4">
            {user && (
              <div className="hidden md:flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">
                  {user.name}
                </span>
                <Badge type={isAdmin ? "Admin" : "Member"}>
                  {isAdmin ? "Admin" : "Member"}
                </Badge>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
