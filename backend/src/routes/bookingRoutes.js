import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createBooking,
  getBookings,
} from "../controllers/bookingController.js";

const router = express.Router();

router.post("/", protect, createBooking);
router.get("/", protect, getBookings);

export default router;
