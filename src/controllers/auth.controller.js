import { User } from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import bcrypt from "bcryptjs";

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, phone, cnic, role, profileImage } = req.body;

  const existing = await User.findOne({
    $or: [{ email }, { cnic }],
  }).lean();

  if (existing) {
    throw new ApiError(409, "Email or CNIC already in use");
  }

  const user = await User.create({
    fullName,
    email,
    password,
    phone,
    cnic,
    role: role || "receptionist",
    profileImage: profileImage || null,
  });

  const userSafe = {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    cnic: user.cnic,
    role: user.role,
    profileImage: user.profileImage,
  };

  return res
    .status(201)
    .json(new ApiResponse(201, { user: userSafe }, "User registered successfully"));
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(401, "Invalid credentials");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new ApiError(401, "Invalid credentials");

  const userSafe = {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    cnic: user.cnic,
    role: user.role,
    profileImage: user.profileImage,
  };

  return res
    .status(200)
    .json(new ApiResponse(200, { user: userSafe }, "Login successful"));
});