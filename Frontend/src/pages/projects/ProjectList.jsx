import React, { useState, useEffect } from "react";
import {
  useGetProjectsQuery,
  useCreateProjectMutation,
} from "../../store/services/projectApi";
import { useSelector } from "react-redux";
import { selectIsAdmin } from "../../store/slices/authSlice";
import { Link } from "react-router-dom";
import Spinner from "../../components/ui/Spinner";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import { useForm } from "react-hook-form";

const ProjectList = () => {
  const isAdmin = useSelector(selectIsAdmin);
  const { data, isLoading } = useGetProjectsQuery(undefined, { pollingInterval: 3000 });
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    document.title = "Projects | Team Task Manager";
  }, []);

  const onSubmit = async (formData) => {
    try {
      await createProject(formData).unwrap();
      setIsModalOpen(false);
      reset();
    } catch (err) {
      console.error("Failed to create project", err);
    }
  };

  if (isLoading) return <Spinner />;

  const projects = data?.projects || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
        {isAdmin && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-primary"
          >
            New Project
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="card">
          <EmptyState message="No projects found. Create one to get started." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const progress =
              project.taskCount === 0
                ? 0
                : Math.round((project.completedCount / project.taskCount) * 100);

            return (
              <Link
                key={project._id}
                to={`/projects/${project._id}`}
                className="card hover:shadow-md transition-shadow"
              >
                <h3 className="text-lg font-bold text-gray-900 mb-2 truncate">
                  {project.name}
                </h3>
                <p className="text-sm text-gray-500 mb-4 line-clamp-2 min-h-[40px]">
                  {project.description || "No description provided."}
                </p>

                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500">Progress</span>
                    <span className="font-medium">{progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{project.members.length} members</span>
                  <span>{project.taskCount} tasks</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Create Project Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Project"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="form-label">Project Name</label>
            <input
              type="text"
              className="form-input"
              {...register("name", { required: "Name is required" })}
            />
            {errors.name && <p className="form-error">{errors.name.message}</p>}
          </div>
          <div>
            <label className="form-label">Description</label>
            <textarea
              className="form-input"
              rows="3"
              {...register("description")}
            ></textarea>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className="btn btn-primary"
            >
              {isCreating ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectList;
