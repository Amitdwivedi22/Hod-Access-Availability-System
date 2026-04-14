import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["hod", "faculty", "student"],
      required: true,
    },
    department: {
      type: String,
      required: true,
    },
    // For faculty/hod
    employeeId: {
      type: String,
    },
    // For faculty
    subjectsAssigned: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Subject",
      },
    ],
    // For student
    usn: {
      type: String,
    },
    semester: {
      type: Number,
    },
    // Password reset via OTP
    resetPasswordOTP: {
      type: String, // bcrypt-hashed OTP
      select: false,
    },
    resetPasswordOTPExpiry: {
      type: Date,
      select: false,
    },
    resetPasswordOTPAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);
