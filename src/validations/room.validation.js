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

export const validateIdParamSchema = z.object({
  params: z.object({
    id: z.string({ required_error: "Room ID is required in URL" }).superRefine(objectIdRefinement),
  }),
});

const roomTypes = ["single", "double", "suite", "deluxe"];
const roomOperationalStatuses = ["available", "occupied", "maintenance"];
const roomCleanlinessStatuses = ["clean", "dirty", "in_service"];

export const createRoomSchema = z.object({
  body: z.object({
    roomNumber: z
      .string({ required_error: "Room number is required" })
      .trim(),

    roomType: z.enum(roomTypes, {
      required_error: "Room type is required",
    }),

    pricePerNight: z
      .number({
        required_error: "Room price is required",
        invalid_type_error: "Price must be a number",
      })
      .positive("Price must be greater than 0"),

    floor: z
      .number({
        required_error: "Floor number is required",
        invalid_type_error: "Floor must be a number",
      })
      .int("Floor must be an integer"),

    status: z
      .enum(roomOperationalStatuses)
      .optional(),
      
    cleanlinessStatus: z
      .enum(roomCleanlinessStatuses)
      .optional(),

    description: z.string().optional().nullable(),
  }),
});

export const updateRoomSchema = z.object({
  body: z.object({
    roomNumber: z.string().trim().optional(),
    roomType: z.enum(roomTypes).optional(),
    pricePerNight: z
      .number({ invalid_type_error: "Price must be a number" })
      .positive("Price must be greater than 0")
      .optional(),
    floor: z
      .number({ invalid_type_error: "Floor must be a number" })
      .int("Floor must be an integer")
      .optional(),
      
    status: z.enum(roomOperationalStatuses).optional(),
    cleanlinessStatus: z.enum(roomCleanlinessStatuses).optional(),
    
    description: z.string().optional().nullable(),
  }),
});

export const updateRoomStatusSchema = z.object({
    body: z.object({
        status: z.enum(roomOperationalStatuses, { 
            required_error: "Room operational status is required" 
        }),
    }),
});

export const updateRoomCleanlinessSchema = z.object({
    body: z.object({
        cleanlinessStatus: z.enum(roomCleanlinessStatuses, { 
            required_error: "Room cleanliness status is required" 
        }),
    }),
});

export const checkAvailabilitySchema = z.object({
  query: z.object({
    startDate: z.string({ required_error: "startDate is required" }).datetime({ message: "startDate must be a valid ISO 8601 date string" }),
    endDate: z.string({ required_error: "endDate is required" }).datetime({ message: "endDate must be a valid ISO 8601 date string" }),
  }).refine(data => new Date(data.startDate) < new Date(data.endDate), {
    message: "startDate must be before endDate",
    path: ["startDate", "endDate"],
  }),
});
