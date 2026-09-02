import express from "express";
import { getMe, updateMe } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { updateUserSchema } from "../validations/userValidations.js";

const router = express.Router();

router.get("/me", protect, getMe);
router.patch("/me", protect, validate(updateUserSchema), updateMe);

export default router;
