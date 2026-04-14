import Subject from "../models/Subject.js";
import Content from "../models/Content.js";
import Marks from "../models/Marks.js";
import Attendance from "../models/Attendance.js";
import User from "../models/User.js";

// @desc    Create a new subject
// @route   POST /api/subject/create
// @access  Private/Faculty
export const createSubject = async (req, res) => {
    try {
        const { subjectName, department, semester } = req.body;

        const subject = await Subject.create({
            subjectName,
            department,
            semester,
            facultyId: req.user._id,
        });

        // Update faculty assigned subjects
        await User.findByIdAndUpdate(req.user._id, {
            $push: { subjectsAssigned: subject._id },
        });

        res.status(201).json({ success: true, subject });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Upload content (syllabus, notes, etc.)
// @route   POST /api/upload/content
// @access  Private/Faculty
export const uploadContent = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No file uploaded" });
        }

        const { subjectId, type } = req.body;

        // Verify faculty owns the subject
        const subject = await Subject.findOne({ _id: subjectId, facultyId: req.user._id });
        if (!subject) {
            return res.status(403).json({ success: false, message: "Not authorized to upload for this subject" });
        }

        const content = await Content.create({
            subjectId,
            type,
            fileUrl: `/uploads/${req.file.filename}`, // Provide correct accessible URL relative to server
            uploadedBy: req.user._id,
        });

        // Notify all students about new content (notes/syllabus)
        if (global.io) {
            global.io.to("student").emit("newContent", {
                success: true,
                message: `New ${type} uploaded for ${subject.subjectName}`,
                subjectName: subject.subjectName,
                type
            });
        }

        res.status(201).json({ success: true, content });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Add marks
// @route   POST /api/marks/add
// @access  Private/Faculty
export const addMarks = async (req, res) => {
    try {
        const { studentId, subjectId, internal1, internal2, assignmentMarks, semesterMarks } = req.body;

        // Verify faculty owns the subject
        const subject = await Subject.findOne({ _id: subjectId, facultyId: req.user._id });
        if (!subject) {
            return res.status(403).json({ success: false, message: "Not authorized to add marks for this subject" });
        }

        // Check if student exists
        const studentExists = await User.findOne({ _id: studentId, role: "student" });
        if (!studentExists) {
            return res.status(404).json({ success: false, message: "Student not found" });
        }

        const marks = await Marks.findOneAndUpdate(
            { studentId, subjectId },
            { internal1, internal2, assignmentMarks, semesterMarks },
            { new: true, upsert: true } // Upsert: create if doesn't exist
        );

        // Notify the specific student
        if (global.io) {
            global.io.to(studentId.toString()).emit("marksUpdated", {
                success: true,
                message: `Your marks for ${subject.subjectName} have been updated.`,
                subjectName: subject.subjectName,
                marks
            });
        }

        res.status(200).json({ success: true, marks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Add/Update Attendance
// @route   POST /api/attendance/add
// @access  Private/Faculty
export const addAttendance = async (req, res) => {
    try {
        const { studentId, subjectId, attendancePercentage } = req.body;

        // Verify faculty owns the subject
        const subject = await Subject.findOne({ _id: subjectId, facultyId: req.user._id });
        if (!subject) {
            return res.status(403).json({ success: false, message: "Not authorized to add attendance for this subject" });
        }

        // Check if student exists
        const studentExists = await User.findOne({ _id: studentId, role: "student" });
        if (!studentExists) {
            return res.status(404).json({ success: false, message: "Student not found" });
        }

        const attendance = await Attendance.findOneAndUpdate(
            { studentId, subjectId },
            { attendancePercentage },
            { new: true, upsert: true }
        );

        // Notify the specific student
        if (global.io) {
            global.io.to(studentId.toString()).emit("attendanceUpdated", {
                success: true,
                message: `Your attendance for ${subject.subjectName} has been updated.`,
                subjectName: subject.subjectName,
                attendancePercentage
            });
        }

        res.status(200).json({ success: true, attendance });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get faculty subjects
// @route   GET /api/subject/my-subjects
// @access  Private/Faculty
export const getMySubjects = async (req, res) => {
    try {
        const subjects = await Subject.find({ facultyId: req.user._id });
        res.status(200).json({ success: true, subjects });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}
