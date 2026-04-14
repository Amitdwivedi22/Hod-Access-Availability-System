import { Router } from "express";
import {
  getFullAccessResource,
  getLimitedResource,
  getViewOnlyResource,
} from "../controllers/accessController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/view", protect, authorize("hod", "faculty", "student"), getViewOnlyResource);
router.get("/limited", protect, authorize("hod", "faculty"), getLimitedResource);
router.get("/full", protect, authorize("hod"), getFullAccessResource);

export default router;
