
import api from "./api";

export const getServices = async (organizationId, params = {}) => {
  const response = await api.get(
    `/organizations/${organizationId}/services`,
    { params }
  );

  return response.data;
};

export const getServiceById = async (organizationId, serviceId) => {
  const response = await api.get(
    `/organizations/${organizationId}/services/${serviceId}`
  );

  return response.data;
};

export const createService = async (organizationId, serviceData) => {
  const response = await api.post(
    `/organizations/${organizationId}/services`,
    serviceData
  );

  return response.data;
};

export const updateService = async (
  organizationId,
  serviceId,
  serviceData
) => {
  const response = await api.patch(
    `/organizations/${organizationId}/services/${serviceId}`,
    serviceData
  );

  return response.data;
};

export const deleteService = async (organizationId, serviceId) => {
  const response = await api.delete(
    `/organizations/${organizationId}/services/${serviceId}`
  );

  return response.data;
};
