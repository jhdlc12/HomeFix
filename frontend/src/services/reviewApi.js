import api from "./api";

export const createReview = async (reviewData) => {
  const response = await api.post("/reviews", reviewData);

  return response.data;
};

export const getServiceReviews = async (serviceId) => {
  const response = await api.get(`/services/${serviceId}/reviews`);

  return response.data;
};
