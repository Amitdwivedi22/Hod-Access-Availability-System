import { body } from "express-validator";
import departments from "../constants/departments.js";
import { allowedStatuses } from "../models/HodStatus.js";

const updateStatusValidator = [
  body("status").isIn(allowedStatuses).withMessage(`Status must be one of: ${allowedStatuses.join(", ")}`),
  body("department").optional().isIn(departments).withMessage("Department is invalid"),
  body("timeSlots").optional().isArray().withMessage("Time slots must be an array"),
  body("timeSlots.*.start").optional().matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage("Time slot start must be in HH:MM format"),
  body("timeSlots.*.end").optional().matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage("Time slot end must be in HH:MM format"),
];

export { updateStatusValidator };
