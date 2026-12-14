import jwt from "jsonwebtoken";

const isProd = process.env.NODE_ENV === "production";

export const sendToken = (user, res, status = 200) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRY,
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  res.status(status).json({
    user: { id: user._id, name: user.name, email: user.email },
  });
};