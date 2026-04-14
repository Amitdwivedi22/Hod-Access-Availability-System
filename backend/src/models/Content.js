import mongoose from "mongoose";

const contentSchema = new mongoose.Schema(
    {
        subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject",
            required: true,
        },
        type: {
            type: String,
            enum: ["syllabus", "notes", "important_questions", "assignment", "timetable"],
            required: true,
        },
        fileUrl: {
            type: String,
            required: true,
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

export default mongoose.model("Content", contentSchema);
