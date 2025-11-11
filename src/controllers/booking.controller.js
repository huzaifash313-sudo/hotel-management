import { Booking } from "../models/Booking.model.js";
import { Room } from "../models/Room.model.js";
import { Guest } from "../models/Guest.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createBooking = asyncHandler(async (req, res) => {
  const bookingData = req.validatedBody;
  const { roomId, guestId, checkInDate, checkOutDate } = bookingData;

  const room = await Room.findById(roomId);
  if (!room) throw new ApiError(404, "Room not found");
  
  const guest = await Guest.findById(guestId);
  if (!guest) throw new ApiError(404, "Guest not found. Cannot create booking without a valid guest.");
  
  if (room.status === "maintenance" || room.status === "unavailable" || room.cleanlinessStatus === "in_service") {
    throw new ApiError(400, `Room ${room.roomNumber} is currently unavailable due to ${room.status} or ${room.cleanlinessStatus}.`);
  }
  
  const overlappingBooking = await Booking.findOne({
    roomId: roomId,
    status: { $in: ["booked", "checked_in"] }, 
    checkOutDate: { $gt: new Date(checkInDate) },
    checkInDate: { $lt: new Date(checkOutDate) }, 
  });

  if (overlappingBooking) {
    throw new ApiError(
      409,
      `Room ${room.roomNumber} is unavailable during the requested period. Overlap detected with another active booking.`
    );
  }
  
  if (!bookingData.userId && req.user && req.user._id) {
    bookingData.userId = req.user._id;
  }
  
  if (!bookingData.userId) {
    throw new ApiError(401, "Authenticated user ID is missing.");
  }

  const booking = await Booking.create(bookingData);

  if (room.status === "available" || room.status === "unclean") {
    await Room.findByIdAndUpdate(roomId, { status: "booked" });
  }

  return res
    .status(201)
    .json(new ApiResponse(201, booking, "Booking created successfully."));
});

export const getAllBookings = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.roomId) filter.roomId = req.query.roomId; 
  if (req.query.status) filter.status = req.query.status;
  
  const bookings = await Booking.find(filter)
    .populate("roomId guestId userId")
    .sort({ checkInDate: 1 });

  return res
    .status(200)
    .json(new ApiResponse(200, bookings, "Bookings fetched successfully"));
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate("roomId guestId userId");

  if (!booking) throw new ApiError(404, "Booking not found");

  return res
    .status(200)
    .json(new ApiResponse(200, booking, "Booking details fetched"));
});

export const updateBooking = asyncHandler(async (req, res) => {
  const bookingData = req.validatedBody;
  
  if (bookingData.roomId || bookingData.checkInDate || bookingData.checkOutDate) {
    throw new ApiError(400, "Cannot update 'roomId', 'checkInDate', or 'checkOutDate' via this endpoint. Please cancel and create a new booking.");
  }
  
  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    bookingData,
    { new: true, runValidators: true }
  );

  if (!booking) throw new ApiError(404, "Booking not found");

  return res
    .status(200)
    .json(new ApiResponse(200, booking, "Booking updated successfully"));
});

export const deleteBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findByIdAndDelete(req.params.id);

  if (!booking) throw new ApiError(404, "Booking not found");
  
  if (booking.status === "checked_out" || booking.status === "cancelled") {
    return res.status(200).json(new ApiResponse(200, null, "Booking deleted. Room status unchanged."));
  }

  const activeBookings = await Booking.findOne({ 
    roomId: booking.roomId, 
    status: { $in: ["booked", "checked_in"] }
  });
  
  if (!activeBookings) {
    await Room.findByIdAndUpdate(booking.roomId, { status: "available" });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Booking cancelled successfully. Room status potentially updated."));
});