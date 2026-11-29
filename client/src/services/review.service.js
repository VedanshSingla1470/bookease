
import api from "./api";

const getBasePath = (organizationId) =>
  `/organizations/${organizationId}/reviews`;

export const getManagedReviews = async (organizationId, params = {}) => {
  const response = await api.get(`${getBasePath(organizationId)}/manage`, {
    params,
  });

  return response.data;
};

export const updateReviewStatus = async (
  organizationId,
  reviewId,
  status
) => {
  const response = await api.patch(
    `${getBasePath(organizationId)}/${reviewId}/status`,
    { status }
  );

  return response.data;
};

export const respondToReview = async (
  organizationId,
  reviewId,
  businessResponse
) => {
  const response = await api.patch(
    `${getBasePath(organizationId)}/${reviewId}/response`,
    { businessResponse }
  );

  return response.data;
};
