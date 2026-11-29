
import api from "./api";

export const getOrganizationBookings = async (organizationId, params = {}) => {
  const response = await api.get(
    `/organizations/${organizationId}/bookings`,
    { params }
  );

  return response.data;
};

export const getBookingById = async (organizationId, bookingId) => {
  const response = await api.get(
    `/organizations/${organizationId}/bookings/${bookingId}`
  );

  return response.data;
};
