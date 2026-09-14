import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import RefreshToken from "../models/RefreshToken.js";
import { env } from "../config/env.js";

import {
  generateRefreshToken,
  hashRefreshToken,
} from "../utils/refreshToken.js";

export const refreshAccessTokenService = async (rawRefreshToken) => {
  if (!rawRefreshToken) {
    const error = new Error("Refresh token is required");
    error.statusCode = 401;
    throw error;
  }

  const refreshTokenRecords = await RefreshToken.find({
    expiresAt: { $gt: new Date() },
  });

  let matchedRecord = null;

  for (const record of refreshTokenRecords) {
    const isMatch = await bcrypt.compare(rawRefreshToken, record.tokenHash);

    if (isMatch) {
      matchedRecord = record;
      break;
    }
  }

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

  // Normal rotation: revoke the current token.
  matchedRecord.revokedAt = new Date();
  await matchedRecord.save();

  const newRefreshToken = generateRefreshToken();
  const newTokenHash = await hashRefreshToken(newRefreshToken);

  await RefreshToken.create({
    user: matchedRecord.user,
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

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};
