
import ApiError from "../utils/ApiError.js";

const formatZodErrors = (error) => {
  return (
    error.issues?.map((e) => ({
      field: e.path.join("."),
      message: e.message,
    })) || [{ message: "Invalid request data" }]
  );
};

export const validateBody = (schema) => (req, res, next) => {
  try {
    const result = schema.parse({ body: req.body });
    req.validatedBody = result.body;
    next();
  } catch (err) {
    const errors = formatZodErrors(err);
    next(new ApiError(400, "Validation failed for request body", errors));
  }
};

export const validateQuery = (schema) => (req, res, next) => {
  try {
    const result = schema.parse({ query: req.query });
    req.validatedQuery = result.query;
    next();
  } catch (err) {
    const errors = formatZodErrors(err);
    next(new ApiError(400, "Validation failed for query parameters", errors));
  }
};
