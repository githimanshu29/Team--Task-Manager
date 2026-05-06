import React from "react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectIsAdmin } from "../../store/slices/authSlice";

const Sidebar = () => {
  const isAdmin = useSelector(selectIsAdmin);

  const links = [
    { name: "Dashboard", path: "/" },
    { name: "Projects", path: "/projects" },
    { name: "All Tasks", path: "/my-tasks" },
  ];

  if (isAdmin) {
    links.push({ name: "Team Management", path: "/team" });
  }

  return (
    <aside className="fixed top-0 left-0 z-20 w-64 h-full pt-16 transition-transform -translate-x-full bg-white border-r border-gray-200 sm:translate-x-0">
      <div className="h-full px-3 pb-4 overflow-y-auto bg-white">
        <ul className="space-y-2 font-medium mt-4">
          {links.map((link) => (
            <li key={link.path}>
              <NavLink
                to={link.path}
                className={({ isActive }) =>
                  `flex items-center p-2 rounded-lg group ${
                    isActive
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-gray-900 hover:bg-gray-100"
                  }`
                }
              >
                <span className="ml-3">{link.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;
