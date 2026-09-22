import { env } from "../config/env.js";

import {
  loginUserService,
  logoutUserService,
  registerUserService,
} from "../services/authServices.js";

import asyncHandler from "../middleware/asyncHandler.js";

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { user, token, refreshToken } = await loginUserService(email, password);

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(200).json({
    message: "Login successful",
    data: {
      token,
      user,
    },
  });
});

export const registerUser = asyncHandler(async (req, res) => {
  const user = await registerUserService(req.body);

  return res.status(201).json({
    message: "User registered successfully",
    data: user,
  });
});

export const logoutUser = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  await logoutUserService(refreshToken);

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
  });

  return res.status(200).json({
    message: "Logout successful",
  });
});
