import Subject from "../models/Subject.js";
import Content from "../models/Content.js";
import Marks from "../models/Marks.js";
import Attendance from "../models/Attendance.js";
import Notice from "../models/Notice.js";
import User from "../models/User.js";

// @desc    Get all data for HOD Overview
// @route   GET /api/hod/all-data
// @access  Private/HOD
export const getAllData = async (req, res) => {
  try {
    const subjects = await Subject.find().populate("facultyId", "name email");
    const contents = await Content.find().populate("subjectId").populate("uploadedBy", "name email");
    const marks = await Marks.find().populate("studentId", "name usn").populate("subjectId", "subjectName");
    const attendances = await Attendance.find().populate("studentId", "name usn").populate("subjectId", "subjectName");
    const faculty = await User.find({ role: "faculty" });
    const students = await User.find({ role: "student" });

    res.status(200).json({
      success: true,
      data: {
        subjects,
        contents,
        marks,
        attendances,
        facultyCount: faculty.length,
        studentCount: students.length,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Attendance Summary (Average per student)
// @route   GET /api/hod/attendance-summary
// @access  Private/HOD
export const getAttendanceSummary = async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select("name usn _id");
    const attendances = await Attendance.find();

    const summary = students.map((student) => {
      const studentAttendances = attendances.filter(
        (a) => a.studentId.toString() === student._id.toString()
      );

      let totalPercentage = 0;
      studentAttendances.forEach((a) => {
        totalPercentage += a.attendancePercentage;
      });

      const average = studentAttendances.length > 0
        ? (totalPercentage / studentAttendances.length).toFixed(2)
        : 0;

      return {
        studentId: student._id,
        name: student.name,
        usn: student.usn,
        averageAttendance: parseFloat(average),
      };
    });

    res.status(200).json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Student Progress
// @route   GET /api/hod/student-progress/:id
// @access  Private/HOD
export const getStudentProgress = async (req, res) => {
  try {
    const studentId = req.params.id;
    const student = await User.findById(studentId).select("-password");

    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    const marks = await Marks.find({ studentId }).populate("subjectId", "subjectName");
    const attendance = await Attendance.find({ studentId }).populate("subjectId", "subjectName");

    res.status(200).json({
      success: true,
      student,
      marks,
      attendance,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create Notice
// @route   POST /api/hod/notice/create
// @access  Private/HOD
export const createNotice = async (req, res) => {
  try {
    const { title, message } = req.body;
    const notice = await Notice.create({
      title,
      message,
      createdBy: req.user._id,
    });

    // Emit via Socket.io to all users or specific roles
    if (global.io) {
      global.io.emit("newNotice", notice);
    }

    res.status(201).json({ success: true, notice });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Notice
// @route   PUT /api/hod/notice/update/:id
// @access  Private/HOD
export const updateNotice = async (req, res) => {
  try {
    const { title, message } = req.body;
    const notice = await Notice.findByIdAndUpdate(
      req.params.id,
      { title, message },
      { new: true }
    );

    if (!notice) {
      return res.status(404).json({ success: false, message: "Notice not found" });
    }

    res.status(200).json({ success: true, notice });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete Notice
// @route   DELETE /api/hod/notice/delete/:id
// @access  Private/HOD
export const deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) {
      return res.status(404).json({ success: false, message: "Notice not found" });
    }
    res.status(200).json({ success: true, message: "Notice deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Notices
// @route   GET /api/hod/notices
// @access  Private
export const getNotices = async (req, res) => {
  try {
    const notices = await Notice.find().sort({ createdAt: -1 }).populate("createdBy", "name");
    res.status(200).json({ success: true, notices });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
// @desc    Update User (Student or Faculty)
// @route   PUT /api/hod/user/:id
// @access  Private/HOD
export const updateUser = async (req, res) => {
  try {
    const { name, email, department, usn, semester, employeeId, role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.department = department || user.department;
    user.role = role || user.role;

    if (user.role === "student") {
      user.usn = usn || user.usn;
      user.semester = semester || user.semester;
    } else {
      user.employeeId = employeeId || user.employeeId;
    }

    const updatedUser = await user.save();

    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete User
// @route   DELETE /api/hod/user/:id
// @access  Private/HOD
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Clean up related data
    if (user.role === "student") {
      await Marks.deleteMany({ studentId: user._id });
      await Attendance.deleteMany({ studentId: user._id });
    } else if (user.role === "faculty") {
      // Reassign subjects or handle them
      await Subject.updateMany({ facultyId: user._id }, { facultyId: null });
    }

    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Subject
// @route   PUT /api/hod/subject/:id
// @access  Private/HOD
export const updateSubject = async (req, res) => {
  try {
    const { subjectName, department, semester, facultyId } = req.body;
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }

    // If faculty is changing, update the User models
    if (facultyId && facultyId !== subject.facultyId?.toString()) {
      // Remove from old faculty
      if (subject.facultyId) {
        await User.findByIdAndUpdate(subject.facultyId, {
          $pull: { subjectsAssigned: subject._id },
        });
      }
      // Add to new faculty
      await User.findByIdAndUpdate(facultyId, {
        $push: { subjectsAssigned: subject._id },
      });
      subject.facultyId = facultyId;
    }

    subject.subjectName = subjectName || subject.subjectName;
    subject.department = department || subject.department;
    subject.semester = semester || subject.semester;

    const updatedSubject = await subject.save();

    res.status(200).json({ success: true, subject: updatedSubject });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete Subject
// @route   DELETE /api/hod/subject/:id
// @access  Private/HOD
export const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);

    if (!subject) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }

    // Clean up
    if (subject.facultyId) {
      await User.findByIdAndUpdate(subject.facultyId, {
        $pull: { subjectsAssigned: subject._id },
      });
    }
    await Marks.deleteMany({ subjectId: subject._id });
    await Attendance.deleteMany({ subjectId: subject._id });
    await Content.deleteMany({ subjectId: subject._id });

    res.status(200).json({ success: true, message: "Subject deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
