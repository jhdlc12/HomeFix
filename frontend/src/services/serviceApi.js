import api from "./api";

export const getServices = async (params = {}) => {
  const response = await api.get("/services", {
    params,
  });

  return response.data;
};
