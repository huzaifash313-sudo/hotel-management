import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, "Room number is required"],
      unique: true,
      trim: true,
    },
    roomType: {
      type: String,
      required: [true, "Room type is required"],
      enum: ["single", "double", "suite", "deluxe"],
    },
    pricePerNight: {
      type: Number,
      required: [true, "Room price is required"],
      min: [0, "Price cannot be negative"],
    },
    floor: {
      type: Number,
      required: [true, "Floor number is required"],
    },
    status: {
      type: String,
      enum: ["available", "occupied", "maintenance"],
      default: "available",
      required: true,
    },
    cleanlinessStatus: {
        type: String,
        enum: ["clean", "dirty", "in_service"],
        default: "clean",
        required: true,
    },
    description: {
      type: String,
      default: null,
      maxlength: 500,
    },
  },
  { 
    timestamps: true,
    versionKey: false 
  }
);

export const Room = mongoose.model("Room", roomSchema);
