import Task from "../models/Task.js";
import Project from "../models/Project.js";
import ApiError from "../utils/ApiError.js";

// GET /api/dashboard
export const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // Get all project IDs this user belongs to
    // Allow users to see stats across all projects in the workspace
    const userProjects = await Project.find().select("_id name");
    const projectIds = userProjects.map((p) => p._id);

    // Run all aggregations in parallel for performance
    const [
      myTasksCount,
      overdueCount,
      statusBreakdown,
      priorityBreakdown,
      recentTasks,
    ] = await Promise.all([
      // Total tasks across company
      Task.countDocuments(),

      // Overdue = past due date and not done
      Task.countDocuments({
        dueDate: { $lt: now },
        status: { $ne: "Done" },
      }),

      // Count of tasks per status across all user's projects
      Task.aggregate([
        { $match: { project: { $in: projectIds } } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),

      // Count of tasks per priority across all user's projects
      Task.aggregate([
        { $match: { project: { $in: projectIds } } },
        { $group: { _id: "$priority", count: { $sum: 1 } } },
      ]),

      // 5 most recently updated tasks
      Task.find()
        .sort({ updatedAt: -1 })
        .limit(5)
        .populate("project", "name")
        .select("title status priority dueDate project updatedAt"),
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          projectCount: userProjects.length,
          myTasksCount,
          overdueCount,
        },
        statusBreakdown,
        priorityBreakdown,
        recentTasks,
        projects: userProjects,
      },
    });
  } catch (err) {
    next(err);
  }
};
