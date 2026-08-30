import Service from "../models/Service.js";

export const createService = async (req, res) => {
  try {
    const { title, description, category, price, location } = req.body;

    if (
      !title ||
      !description ||
      !category ||
      price === undefined ||
      !location
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const service = await Service.create({
      provider: req.user.userId,
      title,
      description,
      category,
      price,
      location,
    });

    return res.status(201).json({
      message: "Service successfully created",
      service,
    });
  } catch (error) {
    console.error("Create service error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

export const getServices = async (req, res) => {
  try {
    const services = await Service.find().populate(
      "provider",
      "firstname lastname",
    );
    res.status(200).json({
      message: "Services Fetched Successfully",
      count: services.length,
      data: services,
    });
  } catch (error) {
    console.error("Get services error:", error);

    res.status(500).json({
      message: "Failed to fetch services",
    });
  }
};

export const getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id).populate(
      "provider",
      "firstname lastname",
    );

    if (!service) {
      return res.status(404).json({
        message: "Service not found",
      });
    }
    return res.status(200).json({
      message: "Service Fetched Successfully",
      service,
    });
  } catch (error) {
    console.error("Create service error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};
