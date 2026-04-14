import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject",
            required: true,
        },
        attendancePercentage: {
            type: Number,
            default: 0,
            min: 0,
            max: 100,
        },
    },
    { timestamps: true }
);

// Prevent duplicate attendance entry for same student and subject
attendanceSchema.index({ studentId: 1, subjectId: 1 }, { unique: true });

export default mongoose.model("Attendance", attendanceSchema);
