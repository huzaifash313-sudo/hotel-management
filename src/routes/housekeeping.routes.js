import express from "express";
import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  markTaskCompleted,
  markTaskInProgress,
} from "../controllers/housekeeping.controller.js";

import { validateBody } from "../middleware/validate.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { validateIdParam } from "../middleware/id.middleware.js";
import { 
  createTaskSchema, 
  updateTaskSchema, 
  markCompletedSchema,
  markInProgressSchema,
} from "../validations/housekeeping.validation.js";

const router = express.Router();

router.use(authenticate);

// Create a housekeeping task
router.post(
  "/",
  authorizeRoles("admin", "housekeeping"),
  validateBody(createTaskSchema),
  createTask
);

// Get all tasks
router.get(
  "/",
  authorizeRoles("admin", "housekeeping", "manager"),
  getAllTasks
);

// Get task by ID
router.get(
  "/:id",
  authorizeRoles("admin", "housekeeping", "manager"),
  validateIdParam,
  getTaskById
);

// Update task
router.put(
  "/:id",
  authorizeRoles("admin", "housekeeping"),
  validateIdParam,
  validateBody(updateTaskSchema),
  updateTask
);

// Delete task
router.delete(
  "/:id",
  authorizeRoles("admin"),
  validateIdParam,
  deleteTask
);

// Mark task as in-progress
router.post(
  "/:id/in-progress",
  authorizeRoles("housekeeping"),
  validateIdParam,
  validateBody(markInProgressSchema),
  markTaskInProgress
);

// Mark task as completed
router.post(
  "/:id/complete",
  authorizeRoles("housekeeping"),
  validateIdParam,
  validateBody(markCompletedSchema),
  markTaskCompleted
);

export default router;
