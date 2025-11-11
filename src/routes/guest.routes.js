import express from "express";
import {
  createGuest,
  getAllGuests,
  getGuestById,
  updateGuest,
  deleteGuest,
} from "../controllers/guest.controller.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js"; 
import { authorizeRoles } from "../middleware/role.middleware.js";
import { validateIdParam } from "../middleware/id.middleware.js";
import { createGuestSchema, updateGuestSchema } from "../validations/guest.validation.js";

const router = express.Router();

router.use(authenticate);

router.post(
  "/", 
  authorizeRoles("admin", "receptionist"), 
  validateBody(createGuestSchema), 
  createGuest
);

router.get("/", authorizeRoles("admin", "manager", "receptionist"), getAllGuests);

router.get("/:id", authorizeRoles("admin", "manager", "receptionist"), validateIdParam, getGuestById);

router.put(
  "/:id", 
  authorizeRoles("admin", "manager", "receptionist"), 
  validateIdParam,
  validateBody(updateGuestSchema), 
  updateGuest
);

router.delete("/:id", authorizeRoles("admin", "manager"), validateIdParam, deleteGuest); 

export default router;
