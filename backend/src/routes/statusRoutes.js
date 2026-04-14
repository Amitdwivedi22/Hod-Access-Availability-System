import { Router } from "express";
import { getActivityLogs, getCurrentStatus, getDepartments } from "../controllers/statusController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/departments", getDepartments);
router.get("/logs", protect, authorize("hod", "faculty", "student"), getActivityLogs);
router.get("/", getCurrentStatus);

export default router;
