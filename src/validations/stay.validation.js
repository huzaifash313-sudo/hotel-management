import { z } from "zod";
import mongoose from "mongoose";

const stayStatus = ["checked_in", "checked_out", "cancelled", "no_show"];

const objectIdRefinement = (val, ctx) => {
    if (val && !mongoose.Types.ObjectId.isValid(val)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Invalid MongoDB ObjectId format",
            path: ctx.path,
        });
    }
};

const requiredObjectId = z.string().superRefine(objectIdRefinement);

export const checkInSchema = z.object({
  body: z.object({
    bookingId: requiredObjectId.refine(val => val.length > 0, { 
        message: "Booking ID is required for check-in" 
    }), 
    checkInTime: z.string().datetime({ message: "Invalid date format, expected ISO 8601" }).optional(),
    status: z.enum(stayStatus).optional(), 
  }),
});

export const checkOutSchema = z.object({
  body: z.object({
    stayId: requiredObjectId.refine(val => val.length > 0, {
        message: "Stay ID is required for check-out"
    }),
    checkOutTime: z.string().datetime({ message: "Invalid date format, expected ISO 8601" }).optional(),
    status: z.literal("checked_out").optional(), 
  }),
});

export const updateStaySchema = z.object({
  body: z.object({
    booking: z.string().optional().superRefine(objectIdRefinement),
    guest: z.string().optional().superRefine(objectIdRefinement),
    room: z.string().optional().superRefine(objectIdRefinement),
    checkInTime: z.string().datetime().optional(), 
    checkOutTime: z.string().datetime().optional().or(z.literal(null)),
    status: z.enum(stayStatus).optional(),
  }),
});
