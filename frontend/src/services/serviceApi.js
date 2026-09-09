import api from "./api";

export const getServices = async (params = {}) => {
  const response = await api.get("/services", {
    params,
  });

  return response.data;
};

export const getServiceById = async (id) => {
  const response = await api.get(`/services/${id}`);

  return response.data;
};

export const createService = async (serviceData) => {
  const response = await api.post("/services", serviceData);

  return response.data;
};
