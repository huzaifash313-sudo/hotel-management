import { Room } from "../models/Room.model.js";
import { Booking } from "../models/Booking.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

// Create a new room
export const createRoom = asyncHandler(async (req, res) => {
  const room = await Room.create(req.validatedBody);
  return res
    .status(201)
    .json(new ApiResponse(201, room, "Room created successfully"));
});

// Get all rooms with optional filters
export const getAllRooms = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.cleanlinessStatus) filter.cleanlinessStatus = req.query.cleanlinessStatus;

  const rooms = await Room.find(filter);
  return res
    .status(200)
    .json(new ApiResponse(200, rooms, "Rooms fetched successfully"));
});

// Get room by ID
export const getRoomById = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw new ApiError(404, "Room not found");

  return res
    .status(200)
    .json(new ApiResponse(200, room, "Room details fetched successfully"));
});

// Update room
export const updateRoom = asyncHandler(async (req, res) => {
  const room = await Room.findByIdAndUpdate(req.params.id, req.validatedBody, {
    new: true,
    runValidators: true,
  });
  if (!room) throw new ApiError(404, "Room not found");

  return res
    .status(200)
    .json(new ApiResponse(200, room, "Room updated successfully"));
});

// Delete room
export const deleteRoom = asyncHandler(async (req, res) => {
  const activeBooking = await Booking.findOne({
    roomId: req.params.id,
    status: { $in: ["booked", "checked_in"] },
  });

  if (activeBooking) {
    throw new ApiError(
      400,
      "Cannot delete room: active or pending bookings exist. Please cancel or check out related bookings first."
    );
  }

  const room = await Room.findByIdAndDelete(req.params.id);
  if (!room) throw new ApiError(404, "Room not found");

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Room deleted successfully"));
});

// Update room operational status (occupied, available, maintenance, etc.)
export const updateRoomStatus = asyncHandler(async (req, res) => {
  const { status } = req.validatedBody;
  const room = await Room.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );
  if (!room) throw new ApiError(404, "Room not found");

  return res
    .status(200)
    .json(new ApiResponse(200, room, "Room operational status updated successfully"));
});

// Update room cleanliness
export const updateRoomCleanliness = asyncHandler(async (req, res) => {
  const { cleanlinessStatus } = req.validatedBody;
  const room = await Room.findByIdAndUpdate(
    req.params.id,
    { cleanlinessStatus },
    { new: true, runValidators: true }
  );
  if (!room) throw new ApiError(404, "Room not found");

  return res
    .status(200)
    .json(new ApiResponse(200, room, "Room cleanliness status updated successfully"));
});

// Check room availability between start and end dates
export const checkRoomAvailability = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  if (!startDate || !endDate) throw new ApiError(400, "Start date and end date are required");

  const start = new Date(startDate);
  const end = new Date(endDate);

  // Correct overlap query using AND
  const overlappingBookings = await Booking.find({
    $and: [
      { checkInDate: { $lt: end } },
      { checkOutDate: { $gt: start } },
    ],
    status: { $in: ["booked", "checked_in"] },
  }).select("roomId");

  const occupiedRoomIds = overlappingBookings.map(b => b.roomId);

  const availableRooms = await Room.find({
    _id: { $nin: occupiedRoomIds },
    status: "available",
    cleanlinessStatus: "clean",
  });

  return res
    .status(200)
    .json(new ApiResponse(200, availableRooms, "Available rooms fetched successfully"));
});