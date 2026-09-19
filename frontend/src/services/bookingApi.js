import api from "./api";

export const createBooking = async (bookingData) => {
  const response = await api.post("/bookings", bookingData);

  return response.data;
};

export const getMyBookings = async () => {
  const response = await api.get("/bookings");

  return response.data;
};

export const getProviderBookings = async () => {
  const response = await api.get("/bookings/provider");

  return response.data;
};

export const getBookingById = async (id) => {
  const response = await api.get(`/bookings/${id}`);

  return response.data;
};

export const confirmBooking = async (id) => {
  const response = await api.patch(`/bookings/confirm/${id}`);

  return response.data;
};

export const rejectBooking = async (id) => {
  const response = await api.patch(`/bookings/reject/${id}`);

  return response.data;
};

export const cancelBooking = async (id) => {
  const response = await api.patch(`/bookings/cancel/${id}`);

  return response.data;
};

export const completeBooking = async (id) => {
  const response = await api.patch(`/bookings/complete/${id}`);

  return response.data;
};
