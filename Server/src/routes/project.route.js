import express from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} from "../controllers/project.controller.js";
import {
  createProjectRules,
  updateProjectRules,
  addMemberRules,
} from "../validators/projectValidator.js";
import validate from "../middlewares/validate.js";
import { protect } from "../middlewares/protect.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = express.Router();

router.use(protect);

router.get("/", getProjects);
router.post("/", isAdmin, createProjectRules, validate, createProject);

router.get("/:id", getProjectById);
router.patch("/:id", isAdmin, updateProjectRules, validate, updateProject);
router.delete("/:id", isAdmin, deleteProject);

router.post("/:id/members", isAdmin, addMemberRules, validate, addMember);
router.delete("/:id/members/:userId", isAdmin, removeMember);

export default router;
