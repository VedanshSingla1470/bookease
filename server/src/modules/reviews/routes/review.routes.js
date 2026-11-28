
import { Router } from "express";

import authenticate from "../../../middleware/authenticate.js";
import validate from "../../../middleware/validate.js";
import requireOrganizationRole from "../../../middleware/requireOrganizationRole.js";

import {
  createReviewController,
  getOrganizationReviewsController,
  getMyReviewsController,
  getReviewsForManagementController,
  updateReviewStatusController,
  respondToReviewController,
} from "../controllers/review.controller.js";

import {
  createReviewSchema,
  reviewQuerySchema,
  reviewManagementQuerySchema,
  updateReviewStatusSchema,
  businessResponseSchema,
} from "../validators/review.validator.js";

const router = Router({ mergeParams: true });

// Public: only published reviews are returned.
router.get(
  "/",
  validate(reviewQuerySchema, "query"),
  getOrganizationReviewsController
);

// Authentication required below this point.
router.use(authenticate);

// Customer review submission.
router.post(
  "/",
  validate(createReviewSchema),
  createReviewController
);

// Customer's own reviews.
router.get(
  "/my",
  validate(reviewQuerySchema, "query"),
  getMyReviewsController
);

// Business management.
router.get(
  "/manage",
  requireOrganizationRole("OWNER", "ADMIN"),
  validate(reviewManagementQuerySchema, "query"),
  getReviewsForManagementController
);

router.patch(
  "/:reviewId/status",
  requireOrganizationRole("OWNER", "ADMIN"),
  validate(updateReviewStatusSchema),
  updateReviewStatusController
);

router.patch(
  "/:reviewId/response",
  requireOrganizationRole("OWNER", "ADMIN"),
  validate(businessResponseSchema),
  respondToReviewController
);

export default router;
