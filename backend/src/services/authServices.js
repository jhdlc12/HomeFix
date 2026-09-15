import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import RefreshToken from "../models/RefreshToken.js";
import { env } from "../config/env.js";

import {
  generateRefreshToken,
  hashRefreshToken,
  digestRefreshToken,
} from "../utils/refreshToken.js";

export const loginUserService = async (email, password) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // Short-lived access token
  const token = jwt.sign(
    {
      userId: user._id,
    },
    env.JWT_SECRET,
    {
      expiresIn: "15m",
    },
  );

  // Long-lived random refresh token
  const refreshToken = generateRefreshToken();

  const tokenDigest = digestRefreshToken(refreshToken);

  // Hash the refresh token before storing it
  const tokenHash = await hashRefreshToken(refreshToken);

  // Identify this login/rotation chain
  const tokenFamily = crypto.randomUUID();

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    user: user._id,
    tokenDigest,
    tokenHash,
    tokenFamily,
    expiresAt,
  });

  return {
    user: {
      _id: user._id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
    },
    token,
    refreshToken,
  };
};

export const registerUserService = async ({
  firstname,
  lastname,
  email,
  password,
}) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    const error = new Error("Email is already registered");
    error.statusCode = 400;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    firstname,
    lastname,
    email,
    password: hashedPassword,
  });

  return user;
};

export const logoutUserService = async (rawRefreshToken) => {
  if (!rawRefreshToken) {
    return;
  }

  const tokenDigest = digestRefreshToken(rawRefreshToken);

  await RefreshToken.findOneAndUpdate(
    {
      tokenDigest,
      revokedAt: null,
    },
    {
      revokedAt: new Date(),
    },
  );
};
