import Subject from "../models/Subject.js";
import Content from "../models/Content.js";
import Marks from "../models/Marks.js";
import Attendance from "../models/Attendance.js";

// @desc    Get Student Dashboard Data
// @route   GET /api/student/dashboard
// @access  Private/Student
export const getStudentDashboard = async (req, res) => {
    try {
        const studentId = req.user._id;

        // We can fetch subjects for the student's semester and department, or just all subjects for now
        // Based on user: semester, department
        const subjects = await Subject.find({
            department: req.user.department,
            semester: req.user.semester,
        });

        const subjectIds = subjects.map((sub) => sub._id);

        // Fetch related data
        const content = await Content.find({ subjectId: { $in: subjectIds } }).populate("subjectId", "subjectName");
        const marks = await Marks.find({ studentId }).populate("subjectId", "subjectName");
        const attendance = await Attendance.find({ studentId }).populate("subjectId", "subjectName");

        // Calculate final attendance (average of attendance across subjects)
        let totalAttendance = 0;
        attendance.forEach(a => totalAttendance += a.attendancePercentage);
        const finalAttendance = attendance.length > 0 ? (totalAttendance / attendance.length).toFixed(2) : 0;

        res.status(200).json({
            success: true,
            data: {
                subjects,
                content,
                marks,
                attendance,
                finalAttendance: parseFloat(finalAttendance),
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
