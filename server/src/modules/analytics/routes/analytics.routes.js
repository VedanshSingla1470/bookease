
import { Router } from "express";

import authenticate from "../../../middleware/authenticate.js";
import requireOrganizationRole from "../../../middleware/requireOrganizationRole.js";
import validate from "../../../middleware/validate.js";

import {
  analyticsQuerySchema,
} from "../validators/analytics.validator.js";

import {
  getDashboardOverviewController,
  getBookingTrendsController,
  getServicePerformanceController,
  getStaffPerformanceController,
  getCustomerStatisticsController,
} from "../controllers/analytics.controller.js";

const router = Router({ mergeParams: true });

router.use(authenticate);

router.use(
  requireOrganizationRole("OWNER", "ADMIN")
);

router.use(validate(analyticsQuerySchema, "query"));

router.get("/overview", getDashboardOverviewController);

router.get("/bookings", getBookingTrendsController);

router.get("/services", getServicePerformanceController);

router.get("/staff", getStaffPerformanceController);

router.get("/customers", getCustomerStatisticsController);

export default router;
