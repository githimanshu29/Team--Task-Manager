import express from "express";
import {
  createTask,
  getTasks,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from "../controllers/task.controller.js";
import {
  createTaskRules,
  updateTaskRules,
} from "../validators/taskValidator.js";
import validate from "../middlewares/validate.js";
import { protect } from "../middlewares/protect.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = express.Router();

router.use(protect);

// /my must come before /:id or Express treats "my" as an id param
router.get("/my", getMyTasks);

router.get("/", getTasks);
router.post("/", isAdmin, createTaskRules, validate, createTask);

router.get("/:id", getTaskById);
router.patch("/:id", updateTaskRules, validate, updateTask);
router.delete("/:id", isAdmin, deleteTask);

export default router;
