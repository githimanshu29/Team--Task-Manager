import Task from "../models/Task.js";
import Project from "../models/Project.js";
import ApiError from "../utils/ApiError.js";

// Helper: check that the requesting user is a member of the task's project
const assertProjectMember = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, "Project not found");
  const isMember = project.members.some((m) => m.toString() === userId.toString());
  if (!isMember)
    throw new ApiError(403, "You are not a member of this project");
  return project;
};

// POST /api/tasks
export const createTask = async (req, res, next) => {
  try {
    const { title, description, project, assignee, status, priority, dueDate } =
      req.body;

    // Verify project exists and requester is a member
    await assertProjectMember(project, req.user._id);

    // If assigning to someone, they must also be a project member
    if (assignee) {
      const proj = await Project.findById(project);
      const assigneeIsMember = proj.members.some(
        (m) => m.toString() === assignee,
      );
      if (!assigneeIsMember) {
        throw new ApiError(400, "Assignee must be a member of the project");
      }
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignee: assignee || null,
      createdBy: req.user._id,
      status,
      priority,
      dueDate,
    });

    await task.populate([
      { path: "assignee", select: "name email" },
      { path: "createdBy", select: "name email" },
      { path: "project", select: "name" },
    ]);

    res.status(201).json({ success: true, task });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks?projectId=xxx
export const getTasks = async (req, res, next) => {
  try {
    const { projectId, status, priority, assignee } = req.query;

    if (!projectId)
      throw new ApiError(400, "projectId query param is required");

    await assertProjectMember(projectId, req.user._id);

    // Build dynamic filter — only include fields that were actually provided
    const filter = { project: projectId };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignee) filter.assignee = assignee;

    const tasks = await Task.find(filter)
      .populate("assignee", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: tasks.length, tasks });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/my
// Returns all tasks assigned to the logged-in user across all projects
export const getMyTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ assignee: req.user._id })
      .populate("project", "name")
      .populate("createdBy", "name email")
      .sort({ dueDate: 1 }); // Sort by due date so overdue tasks surface first

    res.json({ success: true, count: tasks.length, tasks });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/:id
export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignee", "name email")
      .populate("createdBy", "name email")
      .populate("project", "name members");

    if (!task) throw new ApiError(404, "Task not found");

    // Check project membership
    const isMember = task.project.members.some(
      (m) => m.toString() === req.user._id.toString(),
    );
    if (!isMember) throw new ApiError(403, "Access denied");

    res.json({ success: true, task });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/tasks/:id
export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate(
      "project",
      "members",
    );
    if (!task) throw new ApiError(404, "Task not found");

    // Check project membership
    const isMember = task.project.members.some(
      (m) => m.toString() === req.user._id.toString(),
    );
    if (!isMember) throw new ApiError(403, "Access denied");

    // RBAC: Admins can update any field; Members can only change status
    const isAdmin = req.user.role === "Admin";
    const allowedFields = isAdmin
      ? ["title", "description", "assignee", "status", "priority", "dueDate"]
      : ["status"];

    // Filter incoming body to only allowed fields
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      throw new ApiError(400, "No valid fields to update");
    }

    // If admin is changing the assignee, validate they're a project member
    if (updates.assignee) {
      const isAssigneeMember = task.project.members.some(
        (m) => m.toString() === updates.assignee,
      );
      if (!isAssigneeMember) {
        throw new ApiError(400, "Assignee must be a member of the project");
      }
    }

    const updated = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate("assignee", "name email")
      .populate("createdBy", "name email")
      .populate("project", "name");

    res.json({ success: true, task: updated });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id
export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) throw new ApiError(404, "Task not found");
    res.json({ success: true, message: "Task deleted" });
  } catch (err) {
    next(err);
  }
};
