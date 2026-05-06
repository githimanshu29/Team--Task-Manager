import express from "express";
import {
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser,
  createUser,
} from "../controllers/user.controller.js";
import { protect } from "../middlewares/protect.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = express.Router();

router.use(protect);

router.get("/", isAdmin, getAllUsers);
router.post("/", isAdmin, createUser);
router.get("/:id", isAdmin, getUserById);
router.patch("/:id/role", isAdmin, updateUserRole);
router.delete("/:id", isAdmin, deleteUser);

export default router;
