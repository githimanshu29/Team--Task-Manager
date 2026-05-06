import React, { useEffect } from "react";
import { useGetDashboardQuery } from "../store/services/dashboardApi";
import Spinner from "../components/ui/Spinner";
import EmptyState from "../components/ui/EmptyState";
import Badge from "../components/ui/Badge";
import { Link } from "react-router-dom";
import { formatDate, isOverdue } from "../utils/dateUtils";

const Dashboard = () => {
  const { data, isLoading, error } = useGetDashboardQuery(undefined, { pollingInterval: 3000 });

  useEffect(() => {
    document.title = "Dashboard | Team Task Manager";
  }, []);

  if (isLoading) return <Spinner />;
  if (error)
    return (
      <div className="text-red-500">
        Error loading dashboard: {error.data?.message}
      </div>
    );

  const {
    summary,
    statusBreakdown,
    priorityBreakdown,
    recentTasks,
  } = data.data;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card bg-indigo-50 border-indigo-100">
          <h3 className="text-sm font-medium text-indigo-800">My Projects</h3>
          <p className="mt-2 text-3xl font-bold text-indigo-900">
            {summary.projectCount}
          </p>
        </div>
        <div className="card bg-green-50 border-green-100">
          <h3 className="text-sm font-medium text-green-800">Total Tasks</h3>
          <p className="mt-2 text-3xl font-bold text-green-900">
            {summary.myTasksCount}
          </p>
        </div>
        <div className="card bg-red-50 border-red-100">
          <h3 className="text-sm font-medium text-red-800">Overdue Tasks</h3>
          <p className="mt-2 text-3xl font-bold text-red-900">
            {summary.overdueCount}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Breakdown */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Tasks by Status
          </h3>
          {statusBreakdown.length === 0 ? (
            <EmptyState message="No tasks found" />
          ) : (
            <div className="space-y-4">
              {statusBreakdown.map((status) => (
                <div key={status._id} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{status._id}</span>
                  <span className="font-medium">{status.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Priority Breakdown */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Tasks by Priority
          </h3>
          {priorityBreakdown.length === 0 ? (
            <EmptyState message="No tasks found" />
          ) : (
            <div className="space-y-4">
              {priorityBreakdown.map((priority) => (
                <div key={priority._id} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{priority._id}</span>
                  <span className="font-medium">{priority.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Recent Tasks</h3>
          <Link to="/my-tasks" className="text-sm text-indigo-600 hover:underline">
            View all tasks
          </Link>
        </div>
        
        {recentTasks.length === 0 ? (
          <EmptyState message="No recent tasks" />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Task
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Project
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Due Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentTasks.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status);
                  return (
                    <tr key={task._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {task.title}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {task.project?.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge type={task.status}>{task.status}</Badge>
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm ${overdue ? 'text-red-600 font-bold' : 'text-gray-500'}`}>
                        {formatDate(task.dueDate)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
