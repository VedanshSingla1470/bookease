
import { Router } from "express";

import authenticate from "../../../middleware/authenticate.js";

import {
  getPublicOrganization,
  getPublicServices,
  getPublicStaff,
  getPublicAvailability,
  createPublicBooking,
} from "../controllers/public.controller.js";

const router = Router();

router.get("/organizations/:slug", getPublicOrganization);

router.get(
  "/organizations/:organizationId/services",
  getPublicServices
);

router.get(
  "/organizations/:organizationId/staff",
  getPublicStaff
);

router.get(
  "/organizations/:organizationId/availability",
  getPublicAvailability
);

// Only the booking creation operation requires customer authentication.
router.post(
  "/organizations/:organizationId/bookings",
  authenticate,
  createPublicBooking
);

export default router;
