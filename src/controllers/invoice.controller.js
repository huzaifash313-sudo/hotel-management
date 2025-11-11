import { Invoice } from "../models/Invoice.model.js";
import { Stay } from "../models/Stay.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const calculateDaysStayed = (checkIn, checkOut) => {
  const diffTime = Math.abs(new Date(checkOut) - new Date(checkIn));
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
};

// Create invoice for a stay
export const createInvoice = asyncHandler(async (req, res) => {
  const { stayId, additionalCharges = 0 } = req.validatedBody;

  const stay = await Stay.findById(stayId).populate("room booking guest");
  if (!stay) throw new ApiError(404, "Stay not found");

  if (!stay.checkOutTime) {
    throw new ApiError(400, "Cannot create invoice. Guest must be checked out first.");
  }

  const existingInvoice = await Invoice.findOne({ stay: stayId });
  if (existingInvoice) throw new ApiError(400, "Invoice already exists for this stay.");

  const roomPrice = stay.room?.pricePerNight || 0;
  const daysStayed = calculateDaysStayed(stay.checkInTime, stay.checkOutTime);
  const totalAmount = roomPrice * daysStayed + additionalCharges;

  const invoice = await Invoice.create({
    stay: stay._id,
    booking: stay.booking._id,
    guest: stay.guest._id,
    amount: totalAmount,
    additionalCharges,
    daysStayed,
    status: "unpaid",
    invoiceDate: new Date(),
  });

  return res
    .status(201)
    .json(new ApiResponse(201, invoice, "Invoice created successfully"));
});

// Get all invoices
export const getAllInvoices = asyncHandler(async (req, res) => {
  const invoices = await Invoice.find()
    .populate("guest")
    .populate("booking")
    .populate("stay");

  return res
    .status(200)
    .json(new ApiResponse(200, invoices, "All invoices fetched successfully"));
});

// Get invoice by ID
export const getInvoiceById = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id)
    .populate("guest")
    .populate("booking")
    .populate("stay");

  if (!invoice) throw new ApiError(404, "Invoice not found");

  return res
    .status(200)
    .json(new ApiResponse(200, invoice, "Invoice details fetched successfully"));
});

// Update invoice status or details
export const updateInvoiceStatus = asyncHandler(async (req, res) => {
  const updateFields = req.validatedBody;

  const invoice = await Invoice.findByIdAndUpdate(
    req.params.id,
    { ...updateFields },
    { new: true, runValidators: true }
  );

  if (!invoice) throw new ApiError(404, "Invoice not found");

  return res
    .status(200)
    .json(new ApiResponse(200, invoice, "Invoice status/details updated successfully"));
});

// Delete an invoice
export const deleteInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findByIdAndDelete(req.params.id);

  if (!invoice) throw new ApiError(404, "Invoice not found");

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Invoice deleted successfully"));
});
