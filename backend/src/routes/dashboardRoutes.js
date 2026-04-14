import { Router } from "express";
import {
  getFacultyDashboard,
  getHodDashboard,
  getStudentDashboard,
} from "../controllers/dashboardController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/hod", protect, authorize("hod"), getHodDashboard);
router.get("/faculty", protect, authorize("hod", "faculty"), getFacultyDashboard);
router.get("/student", protect, authorize("student"), getStudentDashboard);

export default router;
