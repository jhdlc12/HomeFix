import Booking from "../models/Booking.js";
import Service from "../models/Service.js";

export const createBooking = async (req, res) => {
  try {
    const { service, scheduledDate } = req.body;

    if (!service || !scheduledDate) {
      return res.status(400).json({
        message: "Service and scheduled date are required",
      });
    }

    const existingService = await Service.findById(service);
    if (!existingService) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    const booking = await Booking.create({
      customer: req.user.userId,
      service,
      scheduledDate,
    });
    return res.status(201).json({
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Create booking error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

export const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("service")
      .populate("customer", "firstname lastname");
    res.status(200).json({
      message: "Booking Fetched Successfully",
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("Get Bookings error:", error);

    res.status(500).json({
      message: "Failed to fetch services",
    });
  }
};
