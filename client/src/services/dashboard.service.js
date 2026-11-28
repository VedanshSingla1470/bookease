
import api from "./api";

export const getDashboardOverview = async (organizationId) => {
  const response = await api.get(
    `/organizations/${organizationId}/analytics/overview`
  );

  return response.data;
};

export const getRecentBookings = async (organizationId) => {
  const response = await api.get(
    `/organizations/${organizationId}/bookings`,
    {
      params: {
        page: 1,
        limit: 5,
        sortBy: "createdAt",
        sortOrder: "desc",
      },
    }
  );

  return response.data;
};
