import React from "react";

const Badge = ({ children, type }) => {
  let colorClasses = "bg-gray-100 text-gray-800";

  switch (type) {
    case "Todo":
      colorClasses = "bg-gray-100 text-gray-800";
      break;
    case "In Progress":
      colorClasses = "bg-blue-100 text-blue-800";
      break;
    case "In Review":
      colorClasses = "bg-yellow-100 text-yellow-800";
      break;
    case "Done":
      colorClasses = "bg-green-100 text-green-800";
      break;
    case "Low":
      colorClasses = "bg-gray-100 text-gray-800";
      break;
    case "Medium":
      colorClasses = "bg-yellow-100 text-yellow-800";
      break;
    case "High":
      colorClasses = "bg-red-100 text-red-800";
      break;
    case "Admin":
      colorClasses = "bg-purple-100 text-purple-800";
      break;
    case "Member":
      colorClasses = "bg-teal-100 text-teal-800";
      break;
    default:
      break;
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClasses}`}
    >
      {children}
    </span>
  );
};

export default Badge;
