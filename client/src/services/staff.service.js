
import api from "./api";

const getBasePath = (organizationId) =>
  `/organizations/${organizationId}/staff`;

export const getStaff = async (organizationId, params = {}) => {
  const response = await api.get(getBasePath(organizationId), { params });
  return response.data;
};

export const getStaffById = async (organizationId, staffId) => {
  const response = await api.get(
    `${getBasePath(organizationId)}/${staffId}`
  );
  return response.data;
};

export const createStaff = async (organizationId, staffData) => {
  const response = await api.post(
    getBasePath(organizationId),
    staffData
  );
  return response.data;
};

export const updateStaff = async (
  organizationId,
  staffId,
  staffData
) => {
  const response = await api.patch(
    `${getBasePath(organizationId)}/${staffId}`,
    staffData
  );
  return response.data;
};

export const updateStaffStatus = async (
  organizationId,
  staffId,
  status
) => {
  const response = await api.patch(
    `${getBasePath(organizationId)}/${staffId}/status`,
    { status }
  );
  return response.data;
};
