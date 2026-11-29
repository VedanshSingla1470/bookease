
import express from "express";

import authenticate from "../../../middleware/authenticate.js";
import { requirePlatformAdmin } from "../../../middleware/requirePlatformAdmin.js";

import {
  dashboard,
  listOrganizations,
  changeOrganizationStatus,
  listUsers,
  changeUserStatus,
} from "../controllers/platform-admin.controller.js";

const router = express.Router();

router.use(authenticate);
router.use(requirePlatformAdmin);

router.get("/dashboard", dashboard);
router.get("/organizations", listOrganizations);
router.patch(
  "/organizations/:organizationId/status",
  changeOrganizationStatus
);

router.get("/users", listUsers);
router.patch("/users/:userId/status", changeUserStatus);

export default router;
