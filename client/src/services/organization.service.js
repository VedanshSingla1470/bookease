
import api from "./api";

export const getMyOrganizations = async () => {
  const response = await api.get("/organizations");
  return response.data;
};
