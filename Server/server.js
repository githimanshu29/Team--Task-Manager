import express from "express";
import dotenv, { configDotenv } from "dotenv";

dotenv.config();
import cors from "cors";
import mongoose, { connect } from "mongoose";
import cookieParser from "cookie-parser";
import connectDB from "./src/config/db.js";
import authRoutes from "./src/routes/auth.route.js";

const app = express();
app.set("trust proxy", 1);

app.use(
  cors({
    origin: {},
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({
    message: "server is running",
  });
});

//routes
app.use("/api/auth", authRoutes);

connectDB();

const PORT = process.env.PORT || 6000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
