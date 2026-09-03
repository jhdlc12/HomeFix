import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Service from "../models/Service.js";

export const createBookingService = async (
  userId,
  serviceId,
  scheduledDate,
) => {
  if (scheduledDate < new Date()) {
    const error = new Error("Scheduled date cannot be in the past");
    error.statusCode = 400;
    throw error;
  }

  const existingService = await Service.findById(serviceId);

  if (!existingService) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  if (existingService.provider.toString() === userId) {
    const error = new Error("You cannot book your own service");
    error.statusCode = 400;
    throw error;
  }

  const existingBooking = await Booking.findOne({
    customer: userId,
    service: serviceId,
    scheduledDate,
    status: { $in: ["pending", "confirmed"] },
  });

  if (existingBooking) {
    const error = new Error(
      "You already have an active booking for this service and date",
    );
    error.statusCode = 400;
    throw error;
  }

  const conflictingBooking = await Booking.findOne({
    service: serviceId,
    scheduledDate,
    status: { $in: ["pending", "confirmed"] },
  });

  if (conflictingBooking) {
    const error = new Error("Service is already booked for this date");
    error.statusCode = 400;
    throw error;
  }

  const booking = await Booking.create({
    customer: userId,
    service: serviceId,
    scheduledDate,
  });

  return booking;
};

export const getMyBookingsService = async (userId) => {
  const bookings = await Booking.find({
    customer: userId,
  })
    .populate("service")
    .populate("customer", "firstname lastname");

  return bookings;
};

export const getBookingByIdService = async (bookingId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    const error = new Error("Invalid booking ID");
    error.statusCode = 400;
    throw error;
  }

  const booking = await Booking.findById(bookingId)
    .populate("service")
    .populate("customer", "firstname lastname");

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  const isCustomer = booking.customer._id.toString() === userId;

  const isProvider = booking.service.provider.toString() === userId;

  if (!isCustomer && !isProvider) {
    const error = new Error("Not authorized to view this booking");
    error.statusCode = 403;
    throw error;
  }

  return booking;
};

export const confirmBookingService = async (bookingId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    const error = new Error("Invalid booking ID");
    error.statusCode = 400;
    throw error;
  }

  const booking = await Booking.findById(bookingId);

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  const service = await Service.findById(booking.service);

  if (!service) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  if (service.provider.toString() !== userId) {
    const error = new Error("Not authorized to confirm this booking");
    error.statusCode = 403;
    throw error;
  }

  const confirmedBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      status: "pending",
    },
    {
      status: "confirmed",
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .populate("service")
    .populate("customer", "firstname lastname");

  if (!confirmedBooking) {
    const error = new Error("Only pending bookings can be confirmed");
    error.statusCode = 400;
    throw error;
  }

  return confirmedBooking;
};

export const rejectBookingService = async (bookingId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    const error = new Error("Invalid booking ID");
    error.statusCode = 400;
    throw error;
  }

  const booking = await Booking.findById(bookingId);

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  const service = await Service.findById(booking.service);

  if (!service) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  if (service.provider.toString() !== userId) {
    const error = new Error("Not authorized to reject this booking");
    error.statusCode = 403;
    throw error;
  }

  const rejectedBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      status: "pending",
    },
    {
      status: "rejected",
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .populate("service")
    .populate("customer", "firstname lastname");

  if (!rejectedBooking) {
    const error = new Error("Only pending bookings can be rejected");
    error.statusCode = 400;
    throw error;
  }

  return rejectedBooking;
};

export const cancelBookingService = async (bookingId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    const error = new Error("Invalid booking ID");
    error.statusCode = 400;
    throw error;
  }

  const booking = await Booking.findById(bookingId);

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  if (booking.customer.toString() !== userId) {
    const error = new Error("Not authorized to Cancel this booking");
    error.statusCode = 403;
    throw error;
  }

  const cancelledBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      status: "pending",
    },
    {
      status: "cancelled",
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .populate("service")
    .populate("customer", "firstname lastname");

  if (!cancelledBooking) {
    const error = new Error("Only pending bookings can be cancelled");
    error.statusCode = 400;
    throw error;
  }

  return cancelledBooking;
};

export const getProviderBookingsService = async (userId) => {
  const services = await Service.find({
    provider: userId,
  }).select("_id");

  const serviceIds = services.map((service) => service._id);

  const bookings = await Booking.find({
    service: { $in: serviceIds },
  })
    .populate("service")
    .populate("customer", "firstname lastname");

  return bookings;
};

export const completeBookingService = async (bookingId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    const error = new Error("Invalid booking ID");
    error.statusCode = 400;
    throw error;
  }

  const booking = await Booking.findById(bookingId);

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  const service = await Service.findById(booking.service);

  if (!service) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  if (service.provider.toString() !== userId) {
    const error = new Error("Not authorized to complete this booking");
    error.statusCode = 403;
    throw error;
  }

  const completedBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      status: "confirmed",
    },
    {
      status: "completed",
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .populate("service")
    .populate("customer", "firstname lastname");

  if (!completedBooking) {
    const error = new Error("Only confirmed bookings can be completed");
    error.statusCode = 400;
    throw error;
  }

  return completedBooking;
};
