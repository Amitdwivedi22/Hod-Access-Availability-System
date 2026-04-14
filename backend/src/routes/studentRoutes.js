import express from "express";
import { getStudentDashboard } from "../controllers/studentController.js";
import { protect, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("student"));

router.get("/dashboard", getStudentDashboard);

export default router;
