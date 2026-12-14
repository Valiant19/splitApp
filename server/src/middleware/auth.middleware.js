import { User } from "../models/user.model.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";

export const verifyAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.uid;
  if (!token) {
    throw new ApiError(401, "Unauthorized request: no uid cookie");
  }

  const user = await User.findById(token);
  if (!user) {
    throw new ApiError(401, "Invalid token: user not found");
  }

  req.user = user;
  next();
});
