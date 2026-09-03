import {
  loginUserService,
  registerUserService,
} from "../services/authServices.js";
import asyncHandler from "../middleware/asyncHandler.js";

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { user, token } = await loginUserService(email, password);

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
