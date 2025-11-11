import { z } from "zod";
import mongoose from "mongoose";

const objectIdSchema = z.string().refine(
  (val) => mongoose.Types.ObjectId.isValid(val),
  { message: "Invalid MongoDB ObjectId format" }
);

const dateStringSchema = z.string().datetime({ message: "Must be a valid ISO 8601 date/time string" });

const bookingStatuses = ["booked", "checked_in", "checked_out", "cancelled"];

export const createBookingSchema = z.object({
  body: z.object({
    guestId: objectIdSchema,
    roomId: objectIdSchema,
    userId: objectIdSchema.optional(),
    checkInDate: dateStringSchema,
    checkOutDate: dateStringSchema,
    totalGuests: z
      .number({ required_error: "Total guests count is required" })
      .int("Total guests must be an integer")
      .min(1, "Must be at least 1 guest"),
    totalPrice: z
      .number({ required_error: "Total price is required" })
      .positive("Total price must be positive"),
    depositPaid: z
      .number()
      .min(0, "Deposit cannot be negative")
      .optional()
      .default(0),
    status: z
      .enum(bookingStatuses)
      .optional(),
  }).refine((data) => new Date(data.checkInDate) < new Date(data.checkOutDate), {
    message: "Check-in date must be before Check-out date",
    path: ["checkOutDate"],
  }),
});

export const updateBookingSchema = z.object({
  body: z.object({
    guestId: objectIdSchema.optional(),
    roomId: objectIdSchema.optional(),
    userId: objectIdSchema.optional(),
    checkInDate: dateStringSchema.optional(),
    checkOutDate: dateStringSchema.optional(),
    totalGuests: z.number().int().min(1).optional(),
    totalPrice: z.number().positive().optional(),
    depositPaid: z.number().min(0).optional(),
    status: z.enum(bookingStatuses).optional(),
  })
});
