import { z } from "zod";

const pakPhoneRegex = /^03\d{9}$/;
const pakCnicRegex = /^\d{5}-\d{7}-\d{1}$/;
const allowedRoles = ["admin", "receptionist", "manager", "housekeeping"];

const passwordCheck = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter")
  .regex(/[a-z]/, "Password must include at least one lowercase letter")
  .regex(/[0-9]/, "Password must include at least one number")
  .regex(/[@$!%*?&]/, "Password must include at least one special character");

export const registerSchema = z.object({
  body: z.object({
    fullName: z
      .string()
      .min(3, "Full name must be at least 3 characters")
      .max(50, "Full name too long")
      .regex(/^[a-zA-Z\s]+$/, "Name can only contain letters and spaces"),
    email: z.string().email("Invalid email address"),
    password: passwordCheck,
    phone: z.string().regex(pakPhoneRegex, "Invalid Pakistani phone number"),
    cnic: z.string().regex(pakCnicRegex, "Invalid CNIC format"),
    role: z.enum(allowedRoles).optional(),
    profileImage: z.string().url("Invalid URL for profile image").optional().nullable(),
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
  })
});

export const updateProfileSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, "Full name must be at least 2 characters").optional(),
    phone: z.string().regex(pakPhoneRegex, "Invalid Pakistani phone number").optional(),
    role: z.enum(allowedRoles).optional(),
    profileImage: z.string().url("Invalid URL").optional().nullable(),
    email: z.string().email("Invalid email address").optional(),
    cnic: z.string().regex(pakCnicRegex, "Invalid CNIC format").optional(),
  })
});
