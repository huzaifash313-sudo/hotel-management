import express from "express";
import {
  createRoom,
  getAllRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
  updateRoomStatus,
  updateRoomCleanliness,
  checkRoomAvailability
} from "../controllers/room.controller.js";

import { validateBody, validateQuery } from "../middleware/validate.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { validateIdParam } from "../middleware/id.middleware.js";
import {
  createRoomSchema,
  updateRoomSchema,
  checkAvailabilitySchema,
  updateRoomStatusSchema,
  updateRoomCleanlinessSchema
} from "../validations/room.validation.js";

const router = express.Router();

// Check availability (no authentication required if you want public check)
router.get("/availability", validateQuery(checkAvailabilitySchema), checkRoomAvailability);

// Apply authentication for all routes after this
router.use(authenticate);

// CRUD routes
router.get("/", authorizeRoles("admin", "manager", "receptionist", "housekeeping"), getAllRooms);
router.get("/:id", authorizeRoles("admin", "manager", "receptionist", "housekeeping"), validateIdParam, getRoomById);

router.post("/", authorizeRoles("admin"), validateBody(createRoomSchema), createRoom);
router.put("/:id", authorizeRoles("admin"), validateIdParam, validateBody(updateRoomSchema), updateRoom);
router.delete("/:id", authorizeRoles("admin"), validateIdParam, deleteRoom);

// Patch routes for specific updates
router.patch("/:id/status", authorizeRoles("admin", "receptionist"), validateIdParam, validateBody(updateRoomStatusSchema), updateRoomStatus);
router.patch("/:id/cleanliness", authorizeRoles("admin", "housekeeping"), validateIdParam, validateBody(updateRoomCleanlinessSchema), updateRoomCleanliness);

export default router;
