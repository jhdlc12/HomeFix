import express from "express";
import { validate } from "../middleware/validate.js";
import {
  registerUserSchema,
  loginUserSchema,
} from "../validations/userValidations.js";
import {
  registerUser,
  loginUser,
  logoutUser,
} from "../controllers/authController.js";

const router = express.Router();
router.post("/register", validate(registerUserSchema), registerUser);
router.post("/login", validate(loginUserSchema), loginUser);
router.post("/logout", logoutUser);

export default router;
