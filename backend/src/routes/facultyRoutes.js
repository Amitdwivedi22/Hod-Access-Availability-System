import express from "express";
import {
    createSubject,
    uploadContent,
    addMarks,
    addAttendance,
    getMySubjects
} from "../controllers/facultyController.js";
import { protect, authorizeRoles } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("faculty", "hod")); // HOD can probably do it too, or strict faculty. Let's say faculty.

router.get("/my-subjects", authorizeRoles("faculty"), getMySubjects);
router.post("/subject/create", createSubject);
router.post("/upload/content", upload.single("file"), uploadContent);
router.post("/marks/add", addMarks);
router.post("/attendance/add", addAttendance);

export default router;
