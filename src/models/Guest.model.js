import mongoose from "mongoose";

const guestSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Guest name is required"],
      trim: true,
      index: true,
    },
    email: {
      type: String,
      default: null,
      trim: true,
      unique: true,
      sparse: true,
    },
    phone: {
      type: String,
      required: [true, "Guest phone number is required"],
    },
    cnic: {
      type: String,
      required: [true, "Guest CNIC is required"],
      unique: true,
      index: true,
    },
    address: {
      type: String,
      default: null,
    },
    nationality: {
      type: String,
      default: "Pakistani",
    },
  },
  { 
    timestamps: true,
    versionKey: false
  }
);

export const Guest = mongoose.model("Guest", guestSchema);
