import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema(
  {
    stay: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stay",
      required: [true, "Stay ID is required for invoice"],
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: [true, "Booking ID is required"],
    },
    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Guest",
      required: [true, "Guest ID is required"],
    },
    amount: {
      type: Number,
      required: [true, "Invoice total amount is required"],
      min: [0, "Amount cannot be negative"],
    },
    additionalCharges: {
        type: Number,
        default: 0,
    },
    status: {
      type: String,
      enum: ["pending", "paid", "unpaid"],
      default: "unpaid",
    },
    paymentMethod: {
        type: String,
        enum: ["cash", "card", "bankTransfer", "online"],
        default: null,
        required: false,
    },
    invoiceDate: {
        type: Date,
        default: Date.now,
    },
    daysStayed: {
        type: Number,
        default: 0,
    },
    notes: {
        type: String,
        maxlength: 300,
        default: null,
    }
  },
  { 
    timestamps: true,
    versionKey: false 
  }
);

export const Invoice = mongoose.model("Invoice", invoiceSchema);
