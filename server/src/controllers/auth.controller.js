import crypto from "node:crypto";
import { User } from "../models/user.model.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import { sendEmail, emailVerificationMailgenContent } from "../utils/mail.js";

const SAFE_FIELDS =
  "-password -emailVerificationToken -emailVerificationExpiry";

const sendVerificationEmail = async (user) => {
  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();

  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false });

  const verificationUrl = `${process.env.BASE_URL}/api/v1/auth/verify-email/${unHashedToken}`;

  await sendEmail({
    email: user.email,
    subject: "Verify your email",
    mailgenContent: emailVerificationMailgenContent(
      user.username,
      verificationUrl,
    ),
  });
};

const registerUser = asyncHandler(async (req, res) => {
  const { email, username } = req.body;

  if (!email || !username) {
    throw new ApiError(400, "email and username are required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    if (existingUser.isEmailVerified) {
      return res
        .status(409)
        .json(new ApiResponse(409, {}, "Email already exists"));
    }
    // never verified, so let them start over
    await User.deleteOne({ _id: existingUser._id });
  }

  // isEmailVerified now defaults to false from the schema
  const user = await User.create({ email: normalizedEmail, username });

  try {
    await sendVerificationEmail(user);
  } catch (error) {
    // user exists but mail failed; they can use the resend route
    throw new ApiError(
      500,
      "User created, but the verification email could not be sent. Please request a new one.",
    );
  }

  const createdUser = await User.findById(user._id).select(SAFE_FIELDS);
  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering the user");
  }

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { user: createdUser },
        "User registered. Check your email to verify your account.",
      ),
    );
});

const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;

  if (!token) {
    throw new ApiError(400, "Verification token is missing");
  }

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpiry: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(400, "Token is invalid or expired");
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpiry = undefined;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, { isEmailVerified: true }, "Email verified"));
});

const checkVerificationStatus = asyncHandler(async (req, res) => {
  const { email } = req.query;

  if (!email) {
    throw new ApiError(400, "email is required");
  }

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  }).select("isEmailVerified");

  if (!user) {
    throw new ApiError(404, "user not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { isEmailVerified: user.isEmailVerified },
        user.isEmailVerified ? "Email verified" : "Waiting for verification",
      ),
    );
});

const loginUser = asyncHandler(async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();

  if (!email) {
    throw new ApiError(400, "email is required");
  }

  const existingUser = await User.findOne({ email });

  if (!existingUser || !existingUser.isEmailVerified) {
    return res
      .status(404)
      .json(new ApiResponse(404, {}, "Email does not exist"));
  }

  const next = "/home";

  return res
    .status(200)
    .json(new ApiResponse(200, { next, email: existingUser.email }, "ok"));
});

const resendVerificationEmail = asyncHandler(async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  const user = await User.findOne({ email });

  // only send if the user exists and still needs to verify
  if (user && !user.isEmailVerified) {
    await sendVerificationEmail(user);
  }

  // same reply either way, so nobody can find out which emails are registered
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        "If that account exists and is unverified, an email has been sent.",
      ),
    );
});

export { registerUser, verifyEmail, checkVerificationStatus, loginUser, resendVerificationEmail };
