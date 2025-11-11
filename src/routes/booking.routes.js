import express from "express";
import {
  createBooking,
  getAllBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
} from "../controllers/booking.controller.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js"; 
import { authorizeRoles } from "../middleware/role.middleware.js";
import { validateIdParam } from "../middleware/id.middleware.js";
import { createBookingSchema, updateBookingSchema } from "../validations/booking.validation.js";

const router = express.Router();

router.use(authenticate);

router.post(
  "/",
  authorizeRoles("admin", "receptionist"), 
  validateBody(createBookingSchema),
  createBooking
);

router.get("/", authorizeRoles("admin", "manager", "receptionist"), getAllBookings);

router.get("/:id", authorizeRoles("admin", "manager", "receptionist"), validateIdParam, getBookingById);

router.put(
  "/:id",
  authorizeRoles("admin", "manager", "receptionist"),
  validateIdParam,
  validateBody(updateBookingSchema),
  updateBooking
);

router.delete("/:id", authorizeRoles("admin", "manager"), validateIdParam, deleteBooking);

export default router;
