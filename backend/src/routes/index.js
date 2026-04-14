import express from "express";
import authRoutes from "./authRoutes.js";
import hodRoutes from "./hodRoutes.js";
import facultyRoutes from "./facultyRoutes.js";
import studentRoutes from "./studentRoutes.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/hod", hodRoutes);
router.use("/faculty", facultyRoutes);
router.use("/student", studentRoutes);

export default router;
