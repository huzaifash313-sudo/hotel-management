import { z } from "zod";

const pakCities = [
  "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad",
  "Multan", "Peshawar", "Quetta", "Hyderabad", "Sialkot"
];

const nameRegex = /^[A-Za-z\u0600-\u06FF\s]+$/;
const phoneRegex = /^(?:\+92|0)?3[0-9]{9}$/;
const cnicRegex = /^[0-9]{5}-[0-9]{7}-[0-9]$/;
const allowedRoles = ["admin", "manager", "receptionist", "housekeeping"];

export const passwordSchema = z.object({
  newPassword: z.string()
    .min(8, "Password must be at least 8 characters long")
    .max(50, "Password is too long")
    .regex(/[a-z]/, "Password must contain a lowercase letter")
    .regex(/[A-Z]/, "Password must contain an uppercase letter")
    .regex(/[0-9]/, "Password must contain a number")
});

export const updateUserSchema = z.object({
  body: z.object({
    fullName: z.string()
      .min(3, "Full name must be at least 3 characters")
      .max(100, "Full name is too long")
      .regex(nameRegex, "Name allowed only in Urdu or English")
      .optional(),

    phone: z.string()
      .regex(phoneRegex, "Invalid Pakistani phone number")
      .optional(),

    cnic: z.string()
      .regex(cnicRegex, "CNIC must be 12345-1234567-1")
      .optional(),

    address: z.string()
      .min(5, "Address too short")
      .max(200, "Address too long")
      .optional(),

    city: z.string().refine(
      (val) => pakCities.includes(val),
      { message: "Invalid Pakistani city" }
    ).optional(),
    
    role: z.string().refine(
      (role) => allowedRoles.includes(role),
      { message: `Role must be one of: ${allowedRoles.join(", ")}` }
    ).optional(),

    isActive: z.boolean().optional(),
  })
});

export const changePasswordSchema = z.object({
  body: z.object({
    oldPassword: z.string({ required_error: "Old password is required" }),
    newPassword: passwordSchema.shape.newPassword,
  }).refine(data => data.oldPassword !== data.newPassword, {
    message: "New password must be different from the old password.",
    path: ["newPassword"],
  })
});