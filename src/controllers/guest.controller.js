import { Guest } from "../models/Guest.model.js";
import { Booking } from "../models/Booking.model.js"; 
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createGuest = asyncHandler(async (req, res) => {
  const guestData = req.validatedBody; 

  const existingGuest = await Guest.findOne({
    $or: [
      { cnic: guestData.cnic }, 
      { phone: guestData.phone }
    ],
  });
  
  if (existingGuest) {
    throw new ApiError(409, "Guest with this CNIC or Phone number already exists.");
  }

  const guest = await Guest.create(guestData);

  return res
    .status(201)
    .json(new ApiResponse(201, guest, "Guest created successfully"));
});

export const getAllGuests = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = {};
  
  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { cnic: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  const guests = await Guest.find(filter).sort({ fullName: 1 });

  return res
    .status(200)
    .json(new ApiResponse(200, guests, "Guests fetched successfully"));
});

export const getGuestById = asyncHandler(async (req, res) => {
  const guest = await Guest.findById(req.params.id);

  if (!guest) throw new ApiError(404, "Guest not found");

  return res
    .status(200)
    .json(new ApiResponse(200, guest, "Guest details fetched"));
});

export const updateGuest = asyncHandler(async (req, res) => {
  const guestData = req.validatedBody; 

  const guest = await Guest.findByIdAndUpdate(req.params.id, guestData, {
    new: true,
    runValidators: true, 
  });

  if (!guest) throw new ApiError(404, "Guest not found");

  return res
    .status(200)
    .json(new ApiResponse(200, guest, "Guest updated successfully"));
});

export const deleteGuest = asyncHandler(async (req, res) => {
  const activeBooking = await Booking.findOne({
    guestId: req.params.id,
    status: { $in: ["booked", "checked_in"] },
  });
  
  if (activeBooking) {
    throw new ApiError(400, "Cannot delete guest: Active or pending bookings exist.");
  }

  const guest = await Guest.findByIdAndDelete(req.params.id);

  if (!guest) throw new ApiError(404, "Guest not found");

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Guest deleted successfully"));
});