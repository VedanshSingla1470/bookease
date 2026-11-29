
import api from "./api";

export const getCustomerBookings = async (params = {}) => {
  const response = await api.get("/customer/bookings", { params });
  return response.data;
};

export const cancelCustomerBooking = async (
  organizationId,
  bookingId,
  reason
) => {
  const response = await api.patch(
    `/organizations/${organizationId}/bookings/${bookingId}/cancel`,
    { reason }
  );

  return response.data;
};

export const submitCustomerReview = async (
  organizationId,
  payload
) => {
  const response = await api.post(
    `/organizations/${organizationId}/reviews`,
    payload
  );

  return response.data;
};
