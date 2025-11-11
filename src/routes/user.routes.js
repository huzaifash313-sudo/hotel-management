import express from "express";
import {
  getMe,
  getAllUsers,
  getUserById,
  updateMe,
  updateUserByAdmin,
  deleteUser,
  changePassword,
  uploadProfilePic,
} from "../controllers/user.controller.js";

import { validateBody } from "../middleware/validate.middleware.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { validateIdParam } from "../middleware/id.middleware.js";
import { updateUserSchema, changePasswordSchema } from "../validations/user.validation.js";
import { uploadSingle } from "../middleware/upload.middleware.js";

const router = express.Router();

router.use(authenticate);

router.get("/me", getMe);

router.patch("/me", validateBody(updateUserSchema), updateMe);

router.patch(
  "/me/profile-pic",
  uploadSingle("profiles", "profileImage"),
  (req, res, next) => {
    req.params.id = req.user._id;
    next();
  },
  uploadProfilePic
);

// Change password
router.patch("/change-password", validateBody(changePasswordSchema), changePassword);

// -------- Admin / Manager Routes --------

// Get all users (admin + manager)
router.get("/", authorize("admin", "manager"), getAllUsers);

// Get user by ID
router.get("/:id", authorize("admin", "manager"), validateIdParam, getUserById);

// Update user by admin
router.patch(
  "/:id",
  authorize("admin", "manager"),
  validateIdParam,
  validateBody(updateUserSchema),
  updateUserByAdmin
);

// Upload profile picture by admin / manager
router.patch(
  "/:id/profile-pic",
  authorize("admin", "manager"),
  validateIdParam,
  uploadSingle("profiles", "profileImage"),
  uploadProfilePic
);

// Delete user (admin only)
router.delete("/:id", authorize("admin"), validateIdParam, deleteUser);

export default router;
