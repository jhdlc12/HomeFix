import asyncHandler from "../middleware/asyncHandler.js";
import { getMeService, updateMeService } from "../services/userServices.js";

export const getMe = asyncHandler(async (req, res) => {
  const user = await getMeService(req.user.userId);

  return res.status(200).json({
    message: "User Fetched Successfully",
    data: user,
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await updateMeService(req.user.userId, req.body);

  return res.status(200).json({
    message: "User Updated Successfully",
    data: user,
  });
});
