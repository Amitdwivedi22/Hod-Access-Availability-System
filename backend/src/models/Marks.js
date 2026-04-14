import mongoose from "mongoose";

const marksSchema = new mongoose.Schema(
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
        internal1: {
            type: Number,
            default: 0,
        },
        internal2: {
            type: Number,
            default: 0,
        },
        assignmentMarks: {
            type: Number,
            default: 0,
        },
        semesterMarks: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

// Prevent duplicate marks entry for same student and subject
marksSchema.index({ studentId: 1, subjectId: 1 }, { unique: true });

export default mongoose.model("Marks", marksSchema);
