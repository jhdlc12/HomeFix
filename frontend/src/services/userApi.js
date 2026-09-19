import api from "./api";

export const getMe = async () => {
  const response = await api.get("/users/me");

  return response.data;
};

export const updateMe = async (userData) => {
  const response = await api.patch("/users/me", userData);

  return response.data;
};
