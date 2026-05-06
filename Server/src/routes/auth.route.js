import express from "express";
import {
  register,
  login,
  refreshToken,
  logout,
  getMe,
} from "../controllers/auth.controller.js";
import { protect } from "../middlewares/protect.js";
import { authLimiter } from "../middlewares/rateLimiter.js";
import { signupRules, loginRules } from "../validators/authValidate.js";
import validate from "../middlewares/validate.js";

const router = express.Router();

router.post("/register", authLimiter, signupRules, validate, register);
router.post("/login", authLimiter, loginRules, validate, login);
router.post("/refresh-token", refreshToken);
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);

export default router;
