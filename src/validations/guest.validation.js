import { z } from "zod";

export const createGuestSchema = z.object({
  body: z.object({
    fullName: z
      .string({ required_error: "Guest name is required" })
      .min(3, "Full name must be at least 3 characters")
      .max(100, "Full name cannot exceed 100 characters")
      .trim(),

    email: z
      .string()
      .email("Invalid email format")
      .optional()
      .or(z.literal(null)),

    phone: z
      .string({ required_error: "Phone number is required" })
      .regex(/^[0-9+() -]{7,20}$/, "Invalid phone number format"),

    cnic: z
      .string({ required_error: "CNIC is required" })
      .regex(/^[0-9]{5}-[0-9]{7}-[0-9]$/, "CNIC format must be xxxxx-xxxxxxx-x"),

    address: z.string().max(200, "Address cannot exceed 200 characters").optional(),

    nationality: z.string().optional(),
  }),
});

export const updateGuestSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(3).max(100).optional(),
    email: z.string().email("Invalid email format").optional().or(z.literal(null)),
    phone: z.string().regex(/^[0-9+() -]{7,20}$/, "Invalid phone number format").optional(),
    cnic: z.string().regex(/^[0-9]{5}-[0-9]{7}-[0-9]$/, "CNIC format must be xxxxx-xxxxxxx-x").optional(),
    address: z.string().max(200).optional(),
    nationality: z.string().optional(),
  }),
});
