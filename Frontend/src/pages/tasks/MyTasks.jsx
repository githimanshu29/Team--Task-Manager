import React, { useEffect, useMemo, useState } from "react";
import {
  useGetMyTasksQuery,
  useUpdateTaskMutation,
} from "../../store/services/taskApi";
import Spinner from "../../components/ui/Spinner";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import { formatDate, isOverdue } from "../../utils/dateUtils";
import { Link } from "react-router-dom";

const MyTasks = () => {
  const { data, isLoading, error } = useGetMyTasksQuery(undefined, { pollingInterval: 3000 });
  const [updateTask] = useUpdateTaskMutation();
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    document.title = "All Tasks | Team Task Manager";
  }, []);

  // useMemo ensures we only compute this derived state when the underlying data changes,
  // avoiding unnecessary recalculations on every render.
  const filteredTasks = useMemo(() => {
    if (!data?.tasks) return [];
    if (filter === "All") return data.tasks;
    if (filter === "Overdue") {
      return data.tasks.filter((t) => isOverdue(t.dueDate, t.status));
    }
    return data.tasks.filter((t) => t.status === filter);
  }, [data?.tasks, filter]);

  if (isLoading) return <Spinner />;
  if (error) return <div className="text-red-500">Failed to load tasks.</div>;

  const tasks = data?.tasks || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">All Tasks</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="form-input w-full sm:w-auto"
        >
          <option value="All">All Tasks</option>
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="In Review">In Review</option>
          <option value="Done">Done</option>
          <option value="Overdue">Overdue</option>
        </select>
      </div>

      <div className="card">
        {filteredTasks.length === 0 ? (
          <EmptyState message="No tasks match your filter." />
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
                    Priority
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Due Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTasks.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status);
                  return (
                    <tr key={task._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {task.title}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600 hover:underline">
                        <Link to={`/projects/${task.project?._id}`}>
                          {task.project?.name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge type={task.priority}>{task.priority}</Badge>
                      </td>
                      <td
                        className={`px-6 py-4 whitespace-nowrap text-sm ${
                          overdue ? "text-red-600 font-bold" : "text-gray-500"
                        }`}
                      >
                        {formatDate(task.dueDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          value={task.status}
                          onChange={(e) =>
                            updateTask({ id: task._id, status: e.target.value })
                          }
                          className="text-sm border-gray-300 rounded"
                        >
                          <option value="Todo">Todo</option>
                          <option value="In Progress">In Progress</option>
                          <option value="In Review">In Review</option>
                          <option value="Done">Done</option>
                        </select>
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

export default MyTasks;
