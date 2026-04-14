import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
    {
        subjectName: {
            type: String,
            required: true,
        },
        department: {
            type: String,
            required: true,
        },
        semester: {
            type: Number,
            required: true,
        },
        facultyId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

export default mongoose.model("Subject", subjectSchema);
