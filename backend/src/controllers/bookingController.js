import asyncHandler from "../middleware/asyncHandler.js";
import {
  createBookingService,
  getMyBookingsService,
  getBookingByIdService,
  confirmBookingService,
  rejectBookingService,
  cancelBookingService,
  getProviderBookingsService,
  completeBookingService,
} from "../services/bookingServices.js";

export const createBooking = asyncHandler(async (req, res) => {
  const { service, scheduledDate } = req.body;

  const booking = await createBookingService(
    req.user.userId,
    service,
    scheduledDate,
  );

  return res.status(201).json({
    message: "Booking created successfully",
    data: booking,
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await getMyBookingsService(req.user.userId);

  return res.status(200).json({
    message: "Bookings Fetched Successfully",
    count: bookings.length,
    data: bookings,
  });
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await getBookingByIdService(req.params.id, req.user.userId);

  return res.status(200).json({
    message: "Booking Fetched Successfully",
    data: booking,
  });
});

export const confirmBooking = asyncHandler(async (req, res) => {
  const booking = await confirmBookingService(req.params.id, req.user.userId);

  return res.status(200).json({
    message: "Booking Confirmed Successfully",
    data: booking,
  });
});

export const rejectBooking = asyncHandler(async (req, res) => {
  const booking = await rejectBookingService(req.params.id, req.user.userId);

  return res.status(200).json({
    message: "Booking Rejected Successfully",
    data: booking,
  });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await cancelBookingService(req.params.id, req.user.userId);

  return res.status(200).json({
    message: "Booking Cancelled Successfully",
    data: booking,
  });
});

export const getProviderBookings = asyncHandler(async (req, res) => {
  const bookings = await getProviderBookingsService(req.user.userId);

  return res.status(200).json({
    message: "Provider bookings fetched successfully",
    count: bookings.length,
    data: bookings,
  });
});

export const completeBooking = asyncHandler(async (req, res) => {
  const booking = await completeBookingService(req.params.id, req.user.userId);

  return res.status(200).json({
    message: "Booking Completed Successfully",
    data: booking,
  });
});
