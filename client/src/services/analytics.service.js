
import api from "./api";

const getBasePath = (organizationId) =>
  `/organizations/${organizationId}/analytics`;

export const getAnalyticsOverview = async (organizationId, params = {}) => {
  const response = await api.get(`${getBasePath(organizationId)}/overview`, {
    params,
  });

  return response.data;
};

export const getBookingTrends = async (organizationId, params = {}) => {
  const response = await api.get(`${getBasePath(organizationId)}/bookings`, {
    params,
  });

  return response.data;
};

export const getServicePerformance = async (organizationId, params = {}) => {
  const response = await api.get(`${getBasePath(organizationId)}/services`, {
    params,
  });

  return response.data;
};

export const getStaffPerformance = async (organizationId, params = {}) => {
  const response = await api.get(`${getBasePath(organizationId)}/staff`, {
    params,
  });

  return response.data;
};

export const getCustomerStatistics = async (organizationId, params = {}) => {
  const response = await api.get(`${getBasePath(organizationId)}/customers`, {
    params,
  });

  return response.data;
};
