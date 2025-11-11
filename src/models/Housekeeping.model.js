import mongoose from "mongoose";

const housekeepingSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: [true, "Room ID is required"],
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Staff ID is required"],
    },
    taskType: {
      type: String,
      enum: ["cleaning", "laundry", "maintenance"], 
      required: [true, "Task type is required"],
    },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "cancelled"], 
      default: "pending",
      required: true,
    },
    scheduledDate: {
        type: Date,
        required: [true, "Scheduled date is required"],
    },
    completedDate: {
        type: Date,
        default: null,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User who created the task is required"],
    },
    completedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: 300,
      default: null,
    },
  },
  { 
    timestamps: true,
    versionKey: false
  }
);

export const Housekeeping = mongoose.model("Housekeeping", housekeepingSchema);
