import { Stay } from "../models/Stay.model.js";
import { Booking } from "../models/Booking.model.js";
import { Room } from "../models/Room.model.js";
import { Invoice } from "../models/Invoice.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const checkInGuest = asyncHandler(async (req, res) => {
  const { bookingId, checkInTime } = req.validatedBody;
  const checkInUserId = req.user._id;

  const booking = await Booking.findById(bookingId).populate("roomId");
  if (!booking) throw new ApiError(404, "Booking not found");
  if (booking.status !== "booked") throw new ApiError(400, `Booking status is ${booking.status}. Cannot check in.`);

  const existingStay = await Stay.findOne({ booking: booking._id, status: "checked_in" });
  if (existingStay) throw new ApiError(400, "Stay record already exists for this booking.");

  const room = booking.roomId;
  if (!room) throw new ApiError(404, "Room associated with booking not found");
  if (room.status === "occupied" || room.cleanlinessStatus !== "clean")
    throw new ApiError(400, `Room ${room.roomNumber} is occupied or not clean. Cannot check in.`);

  room.status = "occupied";
  await room.save();

  const stay = await Stay.create({
    booking: booking._id,
    guest: booking.guestId,
    room: room._id,
    checkInTime: checkInTime ? new Date(checkInTime) : new Date(),
    status: "checked_in",
    checkInBy: checkInUserId,
  });

  booking.status = "checked_in";
  await booking.save();

  res.status(201).json(new ApiResponse(201, stay, "Guest checked in successfully"));
});

export const checkOutGuest = asyncHandler(async (req, res) => {
  // FIX: Get stayId from the validated request body instead of req.params.id
  const { stayId, checkOutTime } = req.validatedBody;
  const checkOutUserId = req.user._id;

  // The Stay ID is now correctly being passed to findById
  const stay = await Stay.findById(stayId).populate("room booking guest");
  if (!stay) throw new ApiError(404, "Stay not found");
  if (stay.status !== "checked_in") throw new ApiError(400, `Cannot check out. Stay status is ${stay.status}.`);

  stay.checkOutTime = checkOutTime ? new Date(checkOutTime) : new Date();
  stay.status = "checked_out";
  stay.checkOutBy = checkOutUserId;
  await stay.save();

  if (stay.booking) {
    stay.booking.status = "checked_out";
    await stay.booking.save();
  }

  if (stay.room) {
    stay.room.status = "available";
    stay.room.cleanlinessStatus = "dirty";
    await stay.room.save();
  }

  // ---------- AUTOMATIC INVOICE CREATION (Improved) ----------
  if (stay.booking && stay.guest) {
    const nightsStayed = Math.ceil(
      (stay.checkOutTime.getTime() - stay.checkInTime.getTime()) / (1000 * 60 * 60 * 24)
    ) || 1;

    const roomPrice = stay.room?.pricePerNight || 0;
    const totalAmount = roomPrice * nightsStayed;

    const invoice = await Invoice.create({
      stay: stay._id,
      guest: stay.guest._id,
      booking: stay.booking._id,
      daysStayed: nightsStayed, // Added
      amount: totalAmount, // Fixed field name to 'amount'
      additionalCharges: 0, // Explicitly set to 0 (can be updated later)
      depositPaid: stay.booking.depositPaid || 0, // Pull from booking if available
      status: "unpaid",
    });
  }

  res.status(200).json(new ApiResponse(200, stay, "Guest checked out successfully. Room marked for cleaning and invoice generated."));
});

export const getAllStays = asyncHandler(async (req, res) => {
  const stays = await Stay.find()
    .populate("guest")
    .populate("room")
    .populate("booking")
    .populate("checkInBy")
    .populate("checkOutBy");

  res.status(200).json(new ApiResponse(200, stays, "All stays fetched successfully"));
});

export const getStayById = asyncHandler(async (req, res) => {
  const stay = await Stay.findById(req.params.id)
    .populate("guest")
    .populate("room")
    .populate("booking")
    .populate("checkInBy")
    .populate("checkOutBy");

  if (!stay) throw new ApiError(404, "Stay not found");

  res.status(200).json(new ApiResponse(200, stay, "Stay details fetched successfully"));
});

export const updateStay = asyncHandler(async (req, res) => {
  const stayData = req.validatedBody;

  const stay = await Stay.findById(req.params.id);
  if (!stay) throw new ApiError(404, "Stay not found");

  Object.assign(stay, stayData);
  await stay.save();

  res.status(200).json(new ApiResponse(200, stay, "Stay updated successfully"));
});

export const deleteStay = asyncHandler(async (req, res) => {
  const stay = await Stay.findById(req.params.id).populate("room booking");
  if (!stay) throw new ApiError(404, "Stay not found");

  if (stay.status === "checked_in" && stay.room) {
    stay.room.status = "available";
    stay.room.cleanlinessStatus = "dirty";
    await stay.room.save();
  }

  if (stay.booking && stay.status === "checked_in") {
    stay.booking.status = "booked";
    await stay.booking.save();
  }

  // Ensure related invoices are handled (e.g., deleted or marked cancelled) 
  // await Invoice.deleteMany({ stay: stay._id }); // Add this if invoices should be deleted

  await stay.remove();

  res.status(200).json(new ApiResponse(200, null, "Stay deleted successfully. Room and Booking status updated."));
});