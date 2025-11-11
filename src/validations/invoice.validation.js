import { z } from "zod";
import mongoose from "mongoose";

const objectIdRefinement = (val, ctx) => {
    if (val && !mongoose.Types.ObjectId.isValid(val)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Invalid MongoDB ObjectId format",
            path: ctx.path,
        });
    }
};

const objectIdSchema = z.string().superRefine(objectIdRefinement);

const paymentMethods = ["cash", "card", "bankTransfer", "online"];
const invoiceStatuses = ["paid", "unpaid", "pending"];

export const createInvoiceSchema = z.object({
  body: z.object({
    stayId: objectIdSchema,
    additionalCharges: z
      .number({ invalid_type_error: "Additional charges must be a number" })
      .min(0, "Charges cannot be negative")
      .optional()
      .default(0),
  }),
});

export const updateInvoiceSchema = z.object({
    body: z.object({
        status: z.enum(invoiceStatuses, {
            required_error: "Invoice status is required for update",
            invalid_type_error: `Status must be one of: ${invoiceStatuses.join(", ")}`,
        }).optional(),
        paymentMethod: z.enum(paymentMethods, {
            invalid_type_error: `Payment method must be one of: ${paymentMethods.join(", ")}`,
        }).optional(),
        transactionRef: z.string().max(100, "Reference too long").optional(),
        notes: z.string().max(300, "Notes too long").optional(),
    }).refine(data => data.status || data.paymentMethod || data.transactionRef || data.notes, {
        message: "At least one field (status, paymentMethod, etc.) must be provided for update.",
    }),
});
