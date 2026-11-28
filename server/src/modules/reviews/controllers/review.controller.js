
import {
  createReview,
  getOrganizationReviews,
  getCustomerReviews,
  getReviewsForManagement,
  updateReviewStatus,
  respondToReview,
} from "../services/review.service.js";

export async function createReviewController(req, res, next) {
  try {
    const review = await createReview(
      req.params.organizationId,
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      data: review,
    });
  } catch (error) {
    next(error);
  }
}

export async function getOrganizationReviewsController(
  req,
  res,
  next
) {
  try {
    const result = await getOrganizationReviews(
      req.params.organizationId,
      req.validatedQuery
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyReviewsController(req, res, next) {
  try {
    const result = await getCustomerReviews(
      req.params.organizationId,
      req.user.id,
      req.validatedQuery
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getReviewsForManagementController(
  req,
  res,
  next
) {
  try {
    const result = await getReviewsForManagement(
      req.params.organizationId,
      req.validatedQuery
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateReviewStatusController(
  req,
  res,
  next
) {
  try {
    const review = await updateReviewStatus(
      req.params.organizationId,
      req.params.reviewId,
      req.body.status
    );

    res.status(200).json({
      success: true,
      message: "Review status updated successfully.",
      data: review,
    });
  } catch (error) {
    next(error);
  }
}

export async function respondToReviewController(req, res, next) {
  try {
    const review = await respondToReview(
      req.params.organizationId,
      req.params.reviewId,
      req.user.id,
      req.body.message
    );

    res.status(200).json({
      success: true,
      message: "Response submitted successfully.",
      data: review,
    });
  } catch (error) {
    next(error);
  }
}
