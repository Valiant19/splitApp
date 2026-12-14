import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

export const verifyAuth = async (req, res, next) => {
  try {
    const { id } = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    const user = await User.findById(id).select("-password");
    if (!user) throw new Error("User not found");
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Not logged in" });
  }
};