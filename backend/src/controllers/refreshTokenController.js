import { env } from "../config/env.js";

import asyncHandler from "../middleware/asyncHandler.js";

import {
  refreshAccessTokenService,
} from "../services/refreshTokenService.js";

export const refreshAccessToken = asyncHandler(
  async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    const {
      accessToken,
      refreshToken: newRefreshToken,
    } = await refreshAccessTokenService(refreshToken);

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Token refreshed successfully",
      data: {
        token: accessToken,
      },
    });
  },
);