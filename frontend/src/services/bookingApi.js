import api from "./api";

export const getMyBookings = async () => {
  const response = await api.get("/bookings");

  return response.data;
};

export const getBookingById = async (id) => {
  const response = await api.get(`/bookings/${id}`);

  return response.data;
};

export const createBooking = async (bookingData) => {
  const response = await api.post("/bookings", bookingData);

  return response.data;
};

export const getProviderBookings = async () => {
  const response = await api.get("/bookings/provider");

  return response.data;
};
