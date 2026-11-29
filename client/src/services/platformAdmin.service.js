
import api from "./api";

const BASE_URL = "/platform-admin";

export const getPlatformDashboard = async () => {
  const response = await api.get(`${BASE_URL}/dashboard`);
  return response.data.data;
};

export const getPlatformOrganizations = async (params = {}) => {
  const response = await api.get(`${BASE_URL}/organizations`, {
    params,
  });

  return response.data.data;
};

export const updatePlatformOrganizationStatus = async (
  organizationId,
  status
) => {
  const response = await api.patch(
    `${BASE_URL}/organizations/${organizationId}/status`,
    { status }
  );

  return response.data.data;
};

export const getPlatformUsers = async (params = {}) => {
  const response = await api.get(`${BASE_URL}/users`, {
    params,
  });

  return response.data.data;
};

export const updatePlatformUserStatus = async (userId, status) => {
  const response = await api.patch(
    `${BASE_URL}/users/${userId}/status`,
    { status }
  );

  return response.data.data;
};
