import express from "express";
import {
    getAllData,
    getAttendanceSummary,
    getStudentProgress,
    createNotice,
    updateNotice,
    deleteNotice,
    getNotices
} from "../controllers/hodController.js";
import { protect, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

// All roles can view notices
router.get("/notices", protect, getNotices);

// Only HOD
router.use(protect);
router.use(authorizeRoles("hod"));

router.get("/all-data", getAllData);
router.get("/attendance-summary", getAttendanceSummary);
router.get("/student-progress/:id", getStudentProgress);

// User CRUD
router.put("/user/:id", updateUser);
router.delete("/user/:id", deleteUser);

// Subject CRUD
router.put("/subject/:id", updateSubject);
router.delete("/subject/:id", deleteSubject);

router.post("/notice/create", createNotice);
router.put("/notice/update/:id", updateNotice);
router.delete("/notice/delete/:id", deleteNotice);

export default router;
