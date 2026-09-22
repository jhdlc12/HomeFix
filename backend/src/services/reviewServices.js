import mongoose from "mongoose";
import Review from "../models/Review.js";
import Booking from "../models/Booking.js";
import Service from "../models/Service.js";

export const createReviewService = async (
  bookingId,
  customerId,
  rating,
  comment,
) => {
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

  if (booking.customer.toString() !== customerId) {
    const error = new Error("Not authorized to review this booking");
    error.statusCode = 403;
    throw error;
  }

  if (booking.status !== "completed") {
    const error = new Error("Only completed bookings can be reviewed");
    error.statusCode = 400;
    throw error;
  }

  const existingReview = await Review.findOne({
    booking: bookingId,
  });

  if (existingReview) {
    const error = new Error("You have already reviewed this booking");
    error.statusCode = 400;
    throw error;
  }

  const review = await Review.create({
    customer: customerId,
    service: booking.service,
    booking: bookingId,
    rating,
    comment,
  });

  return review;
};

export const getServiceReviewsService = async (serviceId) => {
  if (!mongoose.Types.ObjectId.isValid(serviceId)) {
    const error = new Error("Invalid service ID");
    error.statusCode = 400;
    throw error;
  }

  const service = await Service.findById(serviceId);

  if (!service) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  const reviews = await Review.find({
    service: serviceId,
  })
    .populate("customer", "firstname lastname")
    .sort({ createdAt: -1 });

  const ratingSummary = await Review.aggregate([
    {
      $match: {
        service: new mongoose.Types.ObjectId(serviceId),
      },
    },
    {
      $group: {
        _id: null,
        averageRating: {
          $avg: "$rating",
        },
        reviewCount: {
          $sum: 1,
        },
      },
    },
  ]);

  const averageRating =
    ratingSummary.length > 0
      ? Number(ratingSummary[0].averageRating.toFixed(1))
      : 0;

  return {
    reviews,
    averageRating,
    reviewCount: reviews.length,
  };
};
