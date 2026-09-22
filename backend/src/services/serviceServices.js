import mongoose from "mongoose";
import Service from "../models/Service.js";
import { ALLOWED_SERVICE_FIELDS } from "../constants.js/service.js";

export const createServiceService = async (userId, serviceData) => {
  const { title, description, category, price, location } = serviceData;

  const service = await Service.create({
    provider: userId,
    title,
    description,
    category,
    price,
    location,
  });

  return service;
};

export const getServicesService = async (
  page,
  limit,
  category,
  location,
  sort,
  order,
  search,
) => {
  const filter = {};

  const sortOrder = order === "asc" ? 1 : -1;
  if (category) {
    filter.category = category;
  }

  if (location) {
    filter.location = location;
  }
  if (search) {
    filter.$or = [
      {
        title: {
          $regex: search,
          $options: "i",
        },
      },
      {
        description: {
          $regex: search,
          $options: "i",
        },
      },
    ];
  }

  const skip = (page - 1) * limit;
  const [services, total] = await Promise.all([
    Service.find(filter)
      .populate("provider", "firstname lastname")
      .skip(skip)
      .limit(limit)
      .sort({ [sort]: sortOrder }),

    Service.countDocuments(filter),
  ]);

  return { services, total };
};

export const getServiceByIdService = async (serviceId) => {
  if (!mongoose.Types.ObjectId.isValid(serviceId)) {
    const error = new Error("Invalid Service ID");
    error.statusCode = 400;
    throw error;
  }

  const service = await Service.findById(serviceId).populate(
    "provider",
    "firstname lastname",
  );

  if (!service) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  return service;
};

export const updateServiceService = async (serviceId, userId, serviceData) => {
  const service = await Service.findById(serviceId);

  if (!service) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  if (service.provider.toString() !== userId) {
    const error = new Error("Not authorized to update this service");
    error.statusCode = 403;
    throw error;
  }

  const updates = {};

  for (const field of ALLOWED_SERVICE_FIELDS) {
    if (serviceData[field] !== undefined) {
      updates[field] = serviceData[field];
    }
  }

  const updatedService = await Service.findByIdAndUpdate(serviceId, updates, {
    returnDocument: "after",
    runValidators: true,
  }).populate("provider", "firstname lastname");

  return updatedService;
};

export const deleteServiceService = async (serviceId, userId) => {
  const service = await Service.findById(serviceId);

  if (!service) {
    const error = new Error("Service not found");
    error.statusCode = 404;
    throw error;
  }

  if (service.provider.toString() !== userId) {
    const error = new Error("Not authorized to delete this service");
    error.statusCode = 403;
    throw error;
  }

  await Service.findByIdAndDelete(serviceId);
};

export const getServiceByCategoryService = async (category) => {
  if (!category) {
    const error = new Error("Category is required");
    error.statusCode = 400;
    throw error;
  }

  const services = await Service.find({
    category,
  }).populate("provider", "firstname lastname");

  return services;
};

export const getMyServicesService = async (
  userId,
  page,
  limit,
  category,
  location,
  sort,
  order,
  search,
) => {
  const filter = {
    provider: userId,
  };

  const sortOrder = order === "asc" ? 1 : -1;

  if (category) {
    filter.category = category;
  }

  if (location) {
    filter.location = location;
  }

  if (search) {
    filter.$or = [
      {
        title: {
          $regex: search,
          $options: "i",
        },
      },
      {
        description: {
          $regex: search,
          $options: "i",
        },
      },
    ];
  }

  const skip = (page - 1) * limit;

  const [services, total] = await Promise.all([
    Service.find(filter)
      .populate("provider", "firstname lastname")
      .skip(skip)
      .limit(limit)
      .sort({ [sort]: sortOrder }),

    Service.countDocuments(filter),
  ]);

  return { services, total };
};
