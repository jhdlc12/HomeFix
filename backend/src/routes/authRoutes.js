import express from "express";
import { validate } from "../middleware/validate.js";
import {
  registerUserSchema,
  loginUserSchema,
} from "../validations/userValidations.js";
import { registerUser, loginUser } from "../controllers/authController.js";

const router = express.Router();
router.post("/register", validate(registerUserSchema), registerUser);
router.post("/login", validate(loginUserSchema), loginUser);

export default router;
