import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  createBookingSchema,
  bookingIdSchema,
} from "../validations/bookingValidations.js";
import {
  cancelBooking,
  completeBooking,
  confirmBooking,
  createBooking,
  getBookingById,
  getMyBookings,
  getProviderBookings,
  rejectBooking,
} from "../controllers/bookingController.js";

const router = express.Router();

router.post("/", protect, validate(createBookingSchema), createBooking);
router.get("/", protect, getMyBookings);
router.get("/provider", protect, getProviderBookings);
router.get(
  "/:id",
  protect,
  validate(bookingIdSchema, "params"),
  getBookingById,
);
router.patch(
  "/confirm/:id",
  protect,
  validate(bookingIdSchema, "params"),
  confirmBooking,
);
router.patch(
  "/reject/:id",
  protect,
  validate(bookingIdSchema, "params"),
  rejectBooking,
);
router.patch(
  "/cancel/:id",
  protect,
  validate(bookingIdSchema, "params"),
  cancelBooking,
);
router.patch(
  "/complete/:id",
  protect,
  validate(bookingIdSchema, "params"),
  completeBooking,
);
export default router;
