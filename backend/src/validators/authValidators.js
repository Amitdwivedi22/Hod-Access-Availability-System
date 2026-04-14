import { body } from "express-validator";
import departments from "../constants/departments.js";

const registerValidator = [
  body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 100 }).withMessage("Name is too long"),
  body("email").trim().isEmail().withMessage("A valid email is required").normalizeEmail(),
  body("password")
    .isLength({ min: 6, max: 64 })
    .withMessage("Password must be between 6 and 64 characters"),
  body("role").isIn(["hod", "faculty", "student"]).withMessage("Role is invalid"),
  body("department")
    .optional()
    .isIn(departments)
    .withMessage("Department is invalid"),
  body("employeeId")
    .if(body("role").isIn(["hod", "faculty"]))
    .trim()
    .notEmpty()
    .withMessage("Employee ID is required for HOD and Faculty"),
  body("usn")
    .if(body("role").equals("student"))
    .trim()
    .notEmpty()
    .withMessage("USN is required for Student"),
  body("year")
    .if(body("role").equals("student"))
    .isInt({ min: 1, max: 6 })
    .withMessage("Year must be between 1 and 6"),
  body("semester")
    .if(body("role").equals("student"))
    .isInt({ min: 1, max: 12 })
    .withMessage("Semester must be between 1 and 12"),
];

const loginValidator = [
  body("email").trim().isEmail().withMessage("A valid email is required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

export { registerValidator, loginValidator };
