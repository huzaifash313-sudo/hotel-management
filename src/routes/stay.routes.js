import express from "express";
import {
  checkInGuest,
  checkOutGuest,
  getAllStays,
  getStayById,
  updateStay,
  deleteStay,
} from "../controllers/stay.controller.js";

import { validateBody } from "../middleware/validate.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { validateIdParam } from "../middleware/id.middleware.js";
import { checkInSchema, checkOutSchema, updateStaySchema } from "../validations/stay.validation.js";

const router = express.Router();

// Apply authentication to all stay routes
router.use(authenticate);

// -------- Check-in / Check-out --------

// Check-in guest (admin, receptionist)
router.post("/check-in", authorizeRoles("admin", "receptionist"), validateBody(checkInSchema), checkInGuest);

// Check-out guest (admin, receptionist)
// ROUTE REMAINS SIMPLE, ID IS READ FROM BODY
router.post("/check-out", authorizeRoles("admin", "receptionist"), validateBody(checkOutSchema), checkOutGuest);

// -------- Stay Management --------

// Get all stays (admin, manager)
router.get("/", authorizeRoles("admin", "manager"), getAllStays);

// Get stay by ID (admin, manager)
router.get("/:id", authorizeRoles("admin", "manager"), validateIdParam, getStayById);

// Update stay (admin only)
router.put("/:id", authorizeRoles("admin"), validateIdParam, validateBody(updateStaySchema), updateStay);

// Delete stay (admin only)
router.delete("/:id", authorizeRoles("admin"), validateIdParam, deleteStay);

export default router;