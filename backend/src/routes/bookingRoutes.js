import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  cancelBooking,
  confirmBooking,
  createBooking,
  getBookingById,
  getMyBookings,
  getProviderBookings,
  rejectBooking,
} from "../controllers/bookingController.js";

const router = express.Router();

router.post("/", protect, createBooking);
router.get("/", protect, getMyBookings);
router.get("/provider", protect, getProviderBookings);
router.get("/:id", protect, getBookingById);
router.patch("/confirm/:id", protect, confirmBooking);
router.patch("/reject/:id", protect, rejectBooking);
router.patch("/cancel/:id", protect, cancelBooking);
export default router;
