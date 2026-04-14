import { Router } from "express";
import { searchUsers } from "../controllers/userController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", protect, authorize("hod", "faculty", "student"), searchUsers);

export default router;
