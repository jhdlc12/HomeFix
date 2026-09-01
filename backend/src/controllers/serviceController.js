import Service from "../models/Service.js";
import { ALLOWED_SERVICE_FIELDS } from "../constants.js/service.js";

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
      data: service,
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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid Service ID",
      });
    }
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
      data: service,
    });
  } catch (error) {
    console.error("Get by Id service error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

export const updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    if (service.provider.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Not authorized to update this service",
      });
    }

    const updates = {};
    for (const field of ALLOWED_SERVICE_FIELDS) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).populate("provider", "firstname lastname");

    return res.status(200).json({
      message: "Service Updated Successfully",
      data: updatedService,
    });
  } catch (error) {
    console.error("Update service error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

export const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    if (service.provider.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Not authorized to update this service",
      });
    }

    const updatedService = await Service.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      message: "Service Deleted Successfully",
    });
  } catch (error) {
    console.error("Delete service error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

export const getServiceByCategory = async (req, res) => {
  try {
    const { category } = req.query;
    if (!category) {
      return res.status(400).json({
        message: "Category is required",
      });
    }

    const services = await Service.find({
      category: category,
    }).populate("provider", "firstName lastName");

    return res.status(200).json({
      message: "Services Fetched Successfully",
      count: services.length,
      data: services,
    });
  } catch (error) {
    console.error("Get service by category service error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};
