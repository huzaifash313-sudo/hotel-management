import { z } from "zod";
import mongoose from "mongoose";

const objectIdRefinement = (val, ctx) => {
  if (!mongoose.Types.ObjectId.isValid(val)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Invalid MongoDB ObjectId format",
      path: ctx.path,
    });
  }
};

const hkStatus = ["pending", "in_progress", "completed", "cancelled"];
const taskTypes = ["cleaning", "laundry", "maintenance"];

export const createTaskSchema = z.object({
  body: z.object({
    roomId: z
      .string({
        required_error: "Room ID is required",
      })
      .superRefine(objectIdRefinement),

    staff: z
      .string({
        required_error: "Housekeeping staff ID is required",
      })
      .superRefine(objectIdRefinement),

    taskType: z.enum(taskTypes, {
      required_error: "Task type is required",
      invalid_type_error: `Task must be one of: ${taskTypes.join(", ")}`,
    }),

    status: z.enum(hkStatus).default("pending").optional(),

    scheduledDate: z
      .string()
      .datetime({ message: "Invalid scheduled date format (expected ISO 8601)" }),

    completedDate: z
      .string()
      .datetime({ message: "Invalid completed date format (expected ISO 8601)" })
      .optional(),

    remarks: z.string().max(300, "Remarks too long").optional(),
  }),
});

export const updateTaskSchema = z.object({
  body: z.object({
    roomId: z.string().optional().superRefine(objectIdRefinement),
    staff: z.string().optional().superRefine(objectIdRefinement),
    taskType: z.enum(taskTypes).optional(),
    status: z.enum(hkStatus).optional(),
    scheduledDate: z.string().datetime().optional(),
    completedDate: z.string().datetime().optional(),
    remarks: z.string().max(300).optional(),
  }),
});

export const markCompletedSchema = z.object({
  body: z.object({
    completedDate: z
      .string()
      .datetime({ message: "Invalid completed date format (expected ISO 8601)" })
      .optional(),
    status: z.literal("completed").default("completed"),
    remarks: z.string().max(300, "Remarks too long").optional(),
  }),
});

export const markInProgressSchema = z.object({
  body: z.object({
    status: z.literal("in_progress").default("in_progress"),
  }),
});
