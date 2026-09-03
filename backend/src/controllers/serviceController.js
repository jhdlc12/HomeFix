import {
  createServiceService,
  getServicesService,
  getServiceByIdService,
  updateServiceService,
  deleteServiceService,
  getServiceByCategoryService,
} from "../services/serviceServices.js";
import asyncHandler from "../middleware/asyncHandler.js";

export const createService = asyncHandler(async (req, res) => {
  const service = await createServiceService(req.user.userId, req.body);

  return res.status(201).json({
    message: "Service successfully created",
    data: service,
  });
});

export const getServices = asyncHandler(async (req, res) => {
  const services = await getServicesService();

  return res.status(200).json({
    message: "Services Fetched Successfully",
    count: services.length,
    data: services,
  });
});

export const getServiceById = asyncHandler(async (req, res) => {
  const service = await getServiceByIdService(req.params.id);

  return res.status(200).json({
    message: "Service Fetched Successfully",
    data: service,
  });
});

export const updateService = asyncHandler(async (req, res) => {
  const service = await updateServiceService(
    req.params.id,
    req.user.userId,
    req.body,
  );

  return res.status(200).json({
    message: "Service Updated Successfully",
    data: service,
  });
});

export const deleteService = asyncHandler(async (req, res) => {
  await deleteServiceService(req.params.id, req.user.userId);

  return res.status(200).json({
    message: "Service Deleted Successfully",
  });
});

export const getServiceByCategory = asyncHandler(async (req, res) => {
  const services = await getServiceByCategoryService(req.query.category);

  return res.status(200).json({
    message: "Services Fetched Successfully",
    count: services.length,
    data: services,
  });
});
