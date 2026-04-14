import mongoose from "mongoose";
import departments from "../constants/departments.js";

const activityLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    department: {
      type: String,
      enum: departments,
      required: true,
      default: "General Administration",
    },
    metadata: {
      status: {
        type: String,
        default: "",
      },
      timeSlots: {
        type: [
          {
            start: { type: String, required: true },
            end: { type: String, required: true },
            label: { type: String, required: true },
          },
        ],
        default: [],
      },
    },
  },
  {
    timestamps: true,
  }
);

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

export default ActivityLog;
