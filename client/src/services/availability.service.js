
import api from "./api";

const getBasePath = (organizationId, staffId) =>
  `/organizations/${organizationId}/staff/${staffId}/availability`;

export const getWeeklySchedule = async (organizationId, staffId) => {
  const response = await api.get(
    `${getBasePath(organizationId, staffId)}/weekly`
  );
  return response.data;
};

export const saveWeeklySchedule = async (
  organizationId,
  staffId,
  scheduleData
) => {
  const response = await api.put(
    `${getBasePath(organizationId, staffId)}/weekly`,
    scheduleData
  );
  return response.data;
};

export const getAvailabilityOverrides = async (
  organizationId,
  staffId,
  from,
  to
) => {
  const response = await api.get(
    `${getBasePath(organizationId, staffId)}/overrides`,
    { params: { from, to } }
  );
  return response.data;
};

export const createAvailabilityOverride = async (
  organizationId,
  staffId,
  overrideData
) => {
  const response = await api.post(
    `${getBasePath(organizationId, staffId)}/overrides`,
    overrideData
  );
  return response.data;
};

export const updateAvailabilityOverride = async (
  organizationId,
  staffId,
  overrideId,
  overrideData
) => {
  const response = await api.patch(
    `${getBasePath(organizationId, staffId)}/overrides/${overrideId}`,
    overrideData
  );
  return response.data;
};

export const deleteAvailabilityOverride = async (
  organizationId,
  staffId,
  overrideId
) => {
  const response = await api.delete(
    `${getBasePath(organizationId, staffId)}/overrides/${overrideId}`
  );
  return response.data;
};
