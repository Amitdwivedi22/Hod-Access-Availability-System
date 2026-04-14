import mongoose from "mongoose";
import departments from "../constants/departments.js";

const allowedStatuses = ["Available", "Busy", "Not Available"];

const hodStatusSchema = new mongoose.Schema(
  {
    department: {
      type: String,
      enum: departments,
      required: [true, "Department is required"],
      default: "General Administration",
      trim: true,
    },
    status: {
      type: String,
      enum: allowedStatuses,
      required: [true, "Status is required"],
      default: "Not Available",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Updated by user is required"],
    },
    lastUpdatedAt: {
      type: Date,
      default: Date.now,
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
  {
    timestamps: true,
  }
);

const HodStatus = mongoose.model("HodStatus", hodStatusSchema);

export { allowedStatuses };
export default HodStatus;
