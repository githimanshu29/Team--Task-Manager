import Project from "../models/Project.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

//  POST /api/projects
export const createProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: [req.user._id],
    });

    await project.populate("owner", "name email role");

    res.status(201).json({ success: true, project });
  } catch (err) {
    next(err);
  }
};

//  GET /api/projects
// Returns only projects the requesting user is a member of
export const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ members: req.user._id })
      .populate("owner", "name email")
      .populate("members", "name email role")
      .sort({ createdAt: -1 });

    // Attach task count to each project for dashboard display
    const projectsWithTaskCount = await Promise.all(
      projects.map(async (project) => {
        const taskCount = await Task.countDocuments({ project: project._id });
        const completedCount = await Task.countDocuments({
          project: project._id,
          status: "Done",
        });
        return {
          ...project.toObject(),
          taskCount,
          completedCount,
        };
      }),
    );

    res.json({
      success: true,
      count: projects.length,
      projects: projectsWithTaskCount,
    });
  } catch (err) {
    next(err);
  }
};

//  GET /api/projects/:id
export const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "name email role")
      .populate("members", "name email role");

    if (!project) throw new ApiError(404, "Project not found");

    // Block access if the user is not a member of this project
    const isMember = project.members.some(
      (m) => m._id.toString() === req.user._id.toString(),
    );
    if (!isMember)
      throw new ApiError(403, "You are not a member of this project");

    res.json({ success: true, project });
  } catch (err) {
    next(err);
  }
};

//  PATCH /api/projects/:id
export const updateProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { name, description },
      { new: true, runValidators: true },
    )
      .populate("owner", "name email")
      .populate("members", "name email role");

    if (!project) throw new ApiError(404, "Project not found");

    res.json({ success: true, project });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/projects/:id
export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) throw new ApiError(404, "Project not found");

    // Cascade delete — remove all tasks belonging to this project
    await Task.deleteMany({ project: req.params.id });

    res.json({ success: true, message: "Project and all its tasks deleted" });
  } catch (err) {
    next(err);
  }
};

// POST /api/projects/:id/members
export const addMember = async (req, res, next) => {
  try {
    const { userId } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) throw new ApiError(404, "Project not found");

    // Verify the user to add actually exists
    const userToAdd = await User.findById(userId);
    if (!userToAdd) throw new ApiError(404, "User not found");

    // Prevent duplicate membership
    if (project.members.includes(userId)) {
      throw new ApiError(409, "User is already a member of this project");
    }

    project.members.push(userId);
    await project.save();

    await project.populate("members", "name email role");

    res.json({
      success: true,
      message: "Member added",
      members: project.members,
    });
  } catch (err) {
    next(err);
  }
};

//DELETE /api/projects/:id/members/:userId
export const removeMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new ApiError(404, "Project not found");

    // Prevent removing the project owner
    if (project.owner.toString() === req.params.userId) {
      throw new ApiError(400, "Cannot remove the project owner");
    }

    project.members = project.members.filter(
      (id) => id.toString() !== req.params.userId,
    );
    await project.save();

    res.json({ success: true, message: "Member removed" });
  } catch (err) {
    next(err);
  }
};
