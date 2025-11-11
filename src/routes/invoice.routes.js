import express from "express";
import {
  createInvoice,
  getAllInvoices,
  getInvoiceById,
  updateInvoiceStatus,
  deleteInvoice,
} from "../controllers/invoice.controller.js";

import { validateBody } from "../middleware/validate.middleware.js";
import { validateIdParam } from "../middleware/id.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { createInvoiceSchema, updateInvoiceSchema } from "../validations/invoice.validation.js";

const router = express.Router();

router.use(authenticate);

// Create invoice
router.post(
  "/",
  authorizeRoles("admin", "manager", "receptionist"),
  validateBody(createInvoiceSchema),
  createInvoice
);

// Get all invoices
router.get(
  "/",
  authorizeRoles("admin", "manager"),
  getAllInvoices
);

// Get invoice by ID
router.get(
  "/:id",
  authorizeRoles("admin", "manager", "receptionist"),
  validateIdParam,
  getInvoiceById
);

// Update invoice status
router.put(
  "/:id",
  authorizeRoles("admin", "manager", "receptionist"),
  validateIdParam,
  validateBody(updateInvoiceSchema),
  updateInvoiceStatus
);

// Delete invoice
router.delete(
  "/:id",
  authorizeRoles("admin"),
  validateIdParam,
  deleteInvoice
);

export default router;
