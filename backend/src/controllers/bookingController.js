import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Service from "../models/Service.js";

export const createBooking = async (req, res) => {
  try {
    const { service, scheduledDate } = req.body;

    if (scheduledDate < new Date()) {
      return res.status(400).json({
        message: "Scheduled date cannot be in the past",
      });
    }

    const existingService = await Service.findById(service);
    if (!existingService) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    if (existingService.provider.toString() === req.user.userId) {
      return res.status(400).json({
        message: "You cannot book your own service",
      });
    }
    const existingBooking = await Booking.findOne({
      customer: req.user.userId,
      service,
      scheduledDate,
      status: { $in: ["pending", "confirmed"] },
    });

    if (existingBooking) {
      return res.status(400).json({
        message: "You already have an active booking for this service and date",
      });
    }
    const conflictingBooking = await Booking.findOne({
      service,
      scheduledDate,
      status: { $in: ["pending", "confirmed"] },
    });

    if (conflictingBooking) {
      return res.status(400).json({
        message: "Service is already booked for this date",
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

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      customer: req.user.userId,
    })
      .populate("service")
      .populate("customer", "firstname lastname");

    res.status(200).json({
      message: "Bookings Fetched Successfully",
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("Get Bookings error:", error);

    res.status(500).json({
      message: "Failed to fetch bookings",
    });
  }
};

export const getBookingById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }
    const booking = await Booking.findById(req.params.id)
      .populate("service")
      .populate("customer", "firstname lastname");

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }
    const isCustomer = booking.customer._id.toString() === req.user.userId;
    const isProvider = booking.service.provider.toString() === req.user.userId;

    if (!isCustomer && !isProvider) {
      return res.status(403).json({
        message: "Not authorized to view this booking",
      });
    }

    return res.status(200).json({
      message: "Booking Fetched Successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Get by Id booking error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

export const confirmBooking = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    const service = await Service.findById(booking.service);

    if (!service) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    if (service.provider.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Not authorized to confirm this booking",
      });
    }

    const confirmedBooking = await Booking.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { status: "confirmed" },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .populate("service")
      .populate("customer", "firstname lastname");

    if (!confirmedBooking) {
      return res.status(400).json({
        message: "Only pending bookings can be confirmed",
      });
    }
    return res.status(200).json({
      message: "Booking Confirmed Successfully",
      data: confirmedBooking,
    });
  } catch (error) {
    console.error("Update booking error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

export const rejectBooking = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    const service = await Service.findById(booking.service);

    if (!service) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    if (service.provider.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Not authorized to reject this booking",
      });
    }

    const rejectedBooking = await Booking.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { status: "rejected" },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .populate("service")
      .populate("customer", "firstname lastname");

    if (!rejectedBooking) {
      return res.status(400).json({
        message: "Only pending bookings can be rejected",
      });
    }

    return res.status(200).json({
      message: "Booking Rejected Successfully",
      data: rejectedBooking,
    });
  } catch (error) {
    console.error("Reject booking error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    if (booking.customer.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Not authorized to Cancel this booking",
      });
    }

    const cancelledBooking = await Booking.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { status: "cancelled" },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .populate("service")
      .populate("customer", "firstname lastname");

    if (!cancelledBooking) {
      return res.status(400).json({
        message: "Only pending bookings can be cancelled",
      });
    }

    return res.status(200).json({
      message: "Booking Cancelled Successfully",
      data: cancelledBooking,
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

export const getProviderBookings = async (req, res) => {
  try {
    const services = await Service.find({ provider: req.user.userId }).select(
      "_id",
    );

    const serviceIds = services.map((service) => service._id);

    const bookings = await Booking.find({
      service: { $in: serviceIds },
    })
      .populate("service")
      .populate("customer", "firstname lastname");

    return res.status(200).json({
      message: "Provider bookings fetched successfully",
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("Get provider bookings error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

export const completeBooking = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    const service = await Service.findById(booking.service);

    if (!service) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    if (service.provider.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Not authorized to complete this booking",
      });
    }

    const completedBooking = await Booking.findOneAndUpdate(
      { _id: req.params.id, status: "confirmed" },
      { status: "completed" },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .populate("service")
      .populate("customer", "firstname lastname");

    if (!completedBooking) {
      return res.status(400).json({
        message: "Only confirmed bookings can be completed",
      });
    }

    return res.status(200).json({
      message: "Booking Completed Successfully",
      data: completedBooking,
    });
  } catch (error) {
    console.error("Complete booking error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};
