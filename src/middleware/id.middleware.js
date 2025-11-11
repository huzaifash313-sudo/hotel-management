// src/middleware/id.middleware.js

import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";

export const validateIdParam = (req, res, next) => {
  const id = req.params.id;

  if (!id) {
    return next(new ApiError(400, "Missing ID parameter in route"));
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new ApiError(400, `Invalid ID format for parameter: ${id}`));
  }

  next();
};
