import { body } from "express-validator";

export const createTaskRules = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Task title is required")
    .isLength({ max: 200 })
    .withMessage("Title max 200 chars"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Description max 1000 chars"),

  body("project")
    .notEmpty()
    .withMessage("Project ID is required")
    .isMongoId()
    .withMessage("Invalid project ID"),

  body("assignee").optional().isMongoId().withMessage("Invalid assignee ID"),

  body("status")
    .optional()
    .isIn(["Todo", "In Progress", "In Review", "Done"])
    .withMessage("Invalid status value"),

  body("priority")
    .optional()
    .isIn(["Low", "Medium", "High"])
    .withMessage("Invalid priority value"),

  body("dueDate")
    .optional()
    .isISO8601()
    .withMessage("Invalid date format (use ISO8601)")
    .toDate(),
];

export const updateTaskRules = [
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty")
    .isLength({ max: 200 })
    .withMessage("Title max 200 chars"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Description max 1000 chars"),

  body("assignee").optional().isMongoId().withMessage("Invalid assignee ID"),

  body("status")
    .optional()
    .isIn(["Todo", "In Progress", "In Review", "Done"])
    .withMessage("Invalid status value"),

  body("priority")
    .optional()
    .isIn(["Low", "Medium", "High"])
    .withMessage("Invalid priority value"),

  body("dueDate")
    .optional()
    .isISO8601()
    .withMessage("Invalid date format")
    .toDate(),
];
