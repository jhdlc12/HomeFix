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

export const refreshAccessTokenService = async (rawRefreshToken) => {
  if (!rawRefreshToken) {
    const error = new Error("Refresh token is required");
    error.statusCode = 401;
    throw error;
  }

  const tokenDigest = digestRefreshToken(rawRefreshToken);

  const matchedRecord = await RefreshToken.findOne({
    tokenDigest,
  });

  if (!matchedRecord) {
    const error = new Error("Invalid or expired refresh token");
    error.statusCode = 401;
    throw error;
  }

  // Token was already used.
  if (matchedRecord.revokedAt) {
    await RefreshToken.updateMany(
      {
        tokenFamily: matchedRecord.tokenFamily,
        revokedAt: null,
      },
      {
        revokedAt: new Date(),
      },
    );

    const error = new Error("Refresh token reuse detected");
    error.statusCode = 401;
    throw error;
  }
  if (matchedRecord.expiresAt <= new Date()) {
    const error = new Error("Invalid or expired refresh token");
    error.statusCode = 401;
    throw error;
  }
  // Normal rotation: revoke the current token atomically.
  const revokedRecord = await RefreshToken.findOneAndUpdate(
    {
      _id: matchedRecord._id,
      revokedAt: null,
    },
    {
      revokedAt: new Date(),
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  if (!revokedRecord) {
    await RefreshToken.updateMany(
      {
        tokenFamily: matchedRecord.tokenFamily,
        revokedAt: null,
      },
      {
        revokedAt: new Date(),
      },
    );

    const error = new Error("Refresh token reuse detected");
    error.statusCode = 401;
    throw error;
  }

  const newRefreshToken = generateRefreshToken();
  const newTokenDigest = digestRefreshToken(newRefreshToken);
  const newTokenHash = await hashRefreshToken(newRefreshToken);

  await RefreshToken.create({
    user: matchedRecord.user,
    tokenDigest: newTokenDigest,
    tokenHash: newTokenHash,
    tokenFamily: matchedRecord.tokenFamily,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  const accessToken = jwt.sign(
    {
      userId: matchedRecord.user,
    },
    env.JWT_SECRET,
    {
      expiresIn: "15m",
    },
  );
  const user = await User.findById(matchedRecord.user).select("-password");

  return {
    accessToken,
    refreshToken: newRefreshToken,
    user,
  };
};
