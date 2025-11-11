import mongoose from "mongoose";

const staySchema = new mongoose.Schema(
  {
    booking: { 
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: [true, "Booking reference required"],
      unique: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: [true, "Room ID is required"],
    },
    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Guest",
      required: [true, "Guest ID is required"],
    },
    status: {
      type: String,
      enum: ["checked_in", "checked_out", "cancelled", "no_show"],
      default: "checked_in",
    },
    checkInTime: {
      type: Date,
      default: Date.now,
      required: true,
    },
    checkOutTime: {
      type: Date,
      default: null,
    },
    checkInBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Check-in User ID required"],
    },
    checkOutBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    }
  },
  { 
    timestamps: true,
    versionKey: false 
  }
);

export const Stay = mongoose.model("Stay", staySchema);
