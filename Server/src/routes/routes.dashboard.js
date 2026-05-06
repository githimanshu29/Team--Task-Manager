import express from "express";
import { getDashboard } from "../controllers/dashboard.controller.js";
import { protect } from "../middlewares/protect.js";

const router = express.Router();

router.get("/", protect, getDashboard);

export default router;
