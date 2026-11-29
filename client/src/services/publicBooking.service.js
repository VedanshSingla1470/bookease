
import api from "./api";

export const getPublicOrganization = async (slug) => {
  const response = await api.get(`/public/organizations/${slug}`);
  return response.data;
};

export const getPublicServices = async (organizationId) => {
  const response = await api.get(
    `/public/organizations/${organizationId}/services`
  );
  return response.data;
};

export const getPublicStaff = async (organizationId, serviceId) => {
  const response = await api.get(
    `/public/organizations/${organizationId}/staff`,
    { params: { serviceId } }
  );

  return response.data;
};

export const getPublicAvailability = async (
  organizationId,
  { serviceId, staffId, date }
) => {
  const response = await api.get(
    `/public/organizations/${organizationId}/availability`,
    {
      params: { serviceId, staffId, date },
    }
  );

  return response.data;
};

export const createPublicBooking = async (organizationId, payload) => {
  const response = await api.post(
    `/public/organizations/${organizationId}/bookings`,
    payload
  );

  return response.data;
};
