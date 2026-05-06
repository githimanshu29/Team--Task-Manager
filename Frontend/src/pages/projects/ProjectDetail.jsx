import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useGetProjectByIdQuery,
  useAddMemberMutation,
  useRemoveMemberMutation,
  useDeleteProjectMutation,
} from "../../store/services/projectApi";
import {
  useGetTasksQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} from "../../store/services/taskApi";
import { useGetUsersQuery } from "../../store/services/userApi";
import { useSelector } from "react-redux";
import { selectIsAdmin, selectCurrentUser } from "../../store/slices/authSlice";
import Spinner from "../../components/ui/Spinner";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import { useForm } from "react-hook-form";
import { formatDate } from "../../utils/dateUtils";

const ProjectDetail = () => {
  const { id: projectId } = useParams();
  const navigate = useNavigate();
  const isAdmin = useSelector(selectIsAdmin);
  const currentUser = useSelector(selectCurrentUser);

  const { data: projectData, isLoading: projLoading } =
    useGetProjectByIdQuery(projectId, { pollingInterval: 3000 });
  const { data: taskData, isLoading: taskLoading } = useGetTasksQuery({
    projectId,
  }, { pollingInterval: 3000 });

  const [deleteProject] = useDeleteProjectMutation();

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    if (projectData?.project) {
      document.title = `${projectData.project.name} | Team Task Manager`;
    }
  }, [projectData]);

  const handleDeleteProject = async () => {
    if (window.confirm("Are you sure? This will delete all tasks inside it.")) {
      try {
        await deleteProject(projectId).unwrap();
        navigate("/projects");
      } catch (err) {
        console.error("Failed to delete project", err);
      }
    }
  };

  if (projLoading || taskLoading) return <Spinner />;

  const project = projectData?.project;
  const tasks = taskData?.tasks || [];

  const columns = ["Todo", "In Progress", "In Review", "Done"];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{project?.name}</h1>
          <p className="text-gray-600 mt-1">{project?.description}</p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <>
              <button
                onClick={() => setIsMemberModalOpen(true)}
                className="btn btn-secondary"
              >
                Manage Team
              </button>
              <button
                onClick={() => {
                  setSelectedTask(null);
                  setIsTaskModalOpen(true);
                }}
                className="btn btn-primary"
              >
                Add Task
              </button>
              <button onClick={handleDeleteProject} className="btn btn-danger">
                Delete Project
              </button>
            </>
          )}
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4 items-start">
        {columns.map((status) => {
          const columnTasks = tasks.filter((t) => t.status === status);
          return (
            <div
              key={status}
              className="bg-gray-100 rounded-lg p-4 min-w-[300px] w-full max-w-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-700">{status}</h3>
                <span className="bg-gray-200 text-gray-600 px-2 py-1 rounded-full text-xs font-bold">
                  {columnTasks.length}
                </span>
              </div>
              <div className="space-y-3">
                {columnTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    isAdmin={isAdmin}
                    currentUser={currentUser}
                    onEdit={() => {
                      setSelectedTask(task);
                      setIsTaskModalOpen(true);
                    }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        projectId={projectId}
        existingTask={selectedTask}
        projectMembers={project?.members || []}
        isAdmin={isAdmin}
        currentUser={currentUser}
      />

      {isAdmin && (
        <ManageMembersModal
          isOpen={isMemberModalOpen}
          onClose={() => setIsMemberModalOpen(false)}
          projectId={projectId}
          currentMembers={project?.members || []}
          ownerId={project?.owner?._id}
        />
      )}
    </div>
  );
};

const TaskCard = ({ task, isAdmin, currentUser, onEdit }) => {
  const [deleteTask] = useDeleteTaskMutation();
  const [updateTask] = useUpdateTaskMutation();

  const isAssignee = task.assignee?._id === currentUser.id;
  const canEdit = isAdmin || isAssignee;

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm("Delete this task?")) {
      await deleteTask(task._id);
    }
  };

  // Quick status update for members via dropdown, or they can click to edit
  const handleStatusChange = async (e) => {
    e.stopPropagation();
    await updateTask({ id: task._id, status: e.target.value });
  };

  return (
    <div
      onClick={() => canEdit && onEdit()}
      className={`bg-white p-3 rounded shadow-sm border border-gray-200 ${
        canEdit ? "cursor-pointer hover:border-indigo-300" : ""
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <Badge type={task.priority}>{task.priority}</Badge>
        {isAdmin && (
          <button
            onClick={handleDelete}
            className="text-red-500 hover:text-red-700 text-xs"
          >
            Delete
          </button>
        )}
      </div>
      <h4 className="font-medium text-gray-900 mb-1">{task.title}</h4>
      {task.dueDate && (
        <p className="text-xs text-gray-500 mb-3">
          Due: {formatDate(task.dueDate)}
        </p>
      )}

      <div className="flex items-center justify-between border-t border-gray-100 pt-2 mt-2">
        <div className="text-xs text-gray-600">
          {task.assignee ? task.assignee.name : "Unassigned"}
        </div>
        {canEdit && !isAdmin && (
          <select
            value={task.status}
            onChange={handleStatusChange}
            onClick={(e) => e.stopPropagation()}
            className="text-xs border-gray-300 rounded"
          >
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="In Review">In Review</option>
            <option value="Done">Done</option>
          </select>
        )}
      </div>
    </div>
  );
};

const TaskModal = ({
  isOpen,
  onClose,
  projectId,
  existingTask,
  projectMembers,
  isAdmin,
  currentUser,
}) => {
  const { register, handleSubmit, reset } = useForm();
  const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();

  useEffect(() => {
    if (existingTask) {
      reset({
        title: existingTask.title,
        description: existingTask.description,
        status: existingTask.status,
        priority: existingTask.priority,
        assignee: existingTask.assignee?._id || "",
        dueDate: existingTask.dueDate
          ? existingTask.dueDate.substring(0, 10)
          : "",
      });
    } else {
      reset({
        title: "",
        description: "",
        status: "Todo",
        priority: "Medium",
        assignee: "",
        dueDate: "",
      });
    }
  }, [existingTask, reset, isOpen]);

  const onSubmit = async (data) => {
    try {
      const payload = { ...data };
      if (!payload.assignee) delete payload.assignee;
      if (!payload.dueDate) delete payload.dueDate;

      if (existingTask) {
        await updateTask({ id: existingTask._id, ...payload }).unwrap();
      } else {
        await createTask({ ...payload, project: projectId }).unwrap();
      }
      onClose();
    } catch (err) {
      console.error("Task save failed", err);
    }
  };

  const isAssignee = existingTask?.assignee?._id === currentUser.id;
  const isMemberEditing = !isAdmin && isAssignee;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={existingTask ? "Edit Task" : "Add Task"}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="form-label">Title</label>
          <input
            type="text"
            className="form-input"
            {...register("title", { required: true })}
            disabled={isMemberEditing}
          />
        </div>
        <div>
          <label className="form-label">Description</label>
          <textarea
            className="form-input"
            rows="3"
            {...register("description")}
            disabled={isMemberEditing}
          ></textarea>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="form-label">Status</label>
            <select className="form-input" {...register("status")}>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="In Review">In Review</option>
              <option value="Done">Done</option>
            </select>
          </div>
          <div>
            <label className="form-label">Priority</label>
            <select
              className="form-input"
              {...register("priority")}
              disabled={isMemberEditing}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="form-label">Assignee</label>
            <select
              className="form-input"
              {...register("assignee")}
              disabled={isMemberEditing}
            >
              <option value="">Unassigned</option>
              {projectMembers.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Due Date</label>
            <input
              type="date"
              className="form-input"
              {...register("dueDate")}
              disabled={isMemberEditing}
            />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button
            type="submit"
            disabled={isCreating || isUpdating}
            className="btn btn-primary"
          >
            Save Task
          </button>
        </div>
      </form>
    </Modal>
  );
};

const ManageMembersModal = ({
  isOpen,
  onClose,
  projectId,
  currentMembers,
  ownerId,
}) => {
  const { data: usersData, isLoading } = useGetUsersQuery(undefined, {
    skip: !isOpen,
  });
  const [addMember] = useAddMemberMutation();
  const [removeMember] = useRemoveMemberMutation();

  const handleAdd = async (userId) => {
    await addMember({ projectId, userId });
  };

  const handleRemove = async (userId) => {
    if (userId === ownerId) return alert("Cannot remove the project owner.");
    await removeMember({ projectId, userId });
  };

  if (isLoading) return null;

  const currentMemberIds = currentMembers.map((m) => m._id);
  const availableUsers = (usersData?.users || []).filter(
    (u) => !currentMemberIds.includes(u._id)
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Manage Team Members">
      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-2">Current Members</h4>
          <ul className="divide-y divide-gray-200 border rounded-md max-h-40 overflow-y-auto">
            {currentMembers.map((member) => (
              <li key={member._id} className="p-3 flex justify-between items-center text-sm">
                <span>{member.name} {member._id === ownerId && "(Owner)"}</span>
                {member._id !== ownerId && (
                  <button
                    onClick={() => handleRemove(member._id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-2">Add New Member</h4>
          {availableUsers.length === 0 ? (
            <p className="text-sm text-gray-500">All users are already in this project.</p>
          ) : (
            <ul className="divide-y divide-gray-200 border rounded-md max-h-40 overflow-y-auto">
              {availableUsers.map((user) => (
                <li key={user._id} className="p-3 flex justify-between items-center text-sm">
                  <span>{user.name} ({user.email})</span>
                  <button
                    onClick={() => handleAdd(user._id)}
                    className="text-indigo-600 hover:text-indigo-800"
                  >
                    Add
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex justify-end pt-4">
          <button onClick={onClose} className="btn btn-primary">
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ProjectDetail;
