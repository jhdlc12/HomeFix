import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { createReviewSchema } from "../validations/reviewValidations.js";
import { createReview } from "../controllers/reviewController.js";

const router = express.Router();
router.post("/", protect, validate(createReviewSchema), createReview);

export default router;
