import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

// GET /api/users
// Admin only. Returns all users for the team management page.
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    next(err);
  }
};

// POST /api/users
// Admin only. Manually create a team member.
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ApiError(400, "User already exists with this email");
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || "Member",
    });

    const safeUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    res.status(201).json({ success: true, message: "User created", user: safeUser });
  } catch (err) {
    next(err);
  }
};

// GET /api/users/:id
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) throw new ApiError(404, "User not found");
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

//  PATCH /api/users/:id/role
// Admin-only: promote or demote a user's role
export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!["Admin", "Member"].includes(role)) {
      throw new ApiError(400, "Role must be Admin or Member");
    }

    // Prevent admin from demoting themselves
    if (req.params.id === req.user._id.toString()) {
      throw new ApiError(400, "You cannot change your own role");
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true },
    ).select("-password");

    if (!user) throw new ApiError(404, "User not found");

    res.json({ success: true, message: `User role updated to ${role}`, user });
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      throw new ApiError(400, "You cannot delete your own account");
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) throw new ApiError(404, "User not found");

    res.json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    next(err);
  }
};
