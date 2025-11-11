// src/middleware/auth.middleware.js
import ApiError from "../utils/ApiError.js";
import { User } from "../models/User.model.js";
import mongoose from "mongoose";

export const authenticate = async (req, res, next) => {
  try {
    const userId = req.headers["x-user-id"];

    if (!userId) {
      throw new ApiError(401, "'x-user-id' header is missing");
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
       throw new ApiError(400, "'x-user-id' is not a valid MongoDB ObjectId");
    }
    
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, "Forbidden: insufficient role"));
  }
  next();
};
