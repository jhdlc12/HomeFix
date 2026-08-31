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

    if (existingService.provider.toString() === req.user.userId) {
      return res.status(400).json({
        message: "You cannot book your own service",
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

export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("service")
      .populate("customer", "firstname lastname");

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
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
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }
    if (booking.status !== "pending") {
      return res.status(400).json({
        message: "Only pending bookings can be confirmed",
      });
    }

    const service = await Service.findById(booking.service);
    if (service.provider.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Not authorized to update this booking",
      });
    }

    const confirmedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: "confirmed" },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .populate("service")
      .populate("customer", "firstname lastname");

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
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }
    if (booking.status !== "pending") {
      return res.status(400).json({
        message: "Only pending bookings can be rejected",
      });
    }
    const service = await Service.findById(booking.service);

    if (service.provider.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Not authorized to update this booking",
      });
    }

    const rejectedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .populate("service")
      .populate("customer", "firstname lastname");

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
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }
    if (booking.status !== "pending") {
      return res.status(400).json({
        message: "Only pending bookings can be cancelled",
      });
    }

    if (booking.customer.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Not authorized to update this booking",
      });
    }

    const cancelledBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: "cancelled" },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .populate("service")
      .populate("customer", "firstname lastname");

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
