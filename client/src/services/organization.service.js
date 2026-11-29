
import api from "./api";

export const getMyOrganizations = async () => {
  const response = await api.get("/organizations");
  return response.data;
};

export const createOrganization = async (organizationData) => {
  const response = await api.post(
    "/organizations",
    organizationData
  );
  return response.data;
};


export const updateOrganization = async (organizationId, organizationData) => {
  const response = await api.patch(
    `/organizations/${organizationId}`,
    organizationData
  );

  return response.data;
};

