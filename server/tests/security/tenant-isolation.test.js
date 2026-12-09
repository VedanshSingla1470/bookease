import { describe, it, expect } from "vitest";
import express from "express";
import request from "supertest";
import bcrypt from "bcrypt";

import User from "../../src/modules/users/models/user.model.js";
import Organization from "../../src/modules/organizations/models/organization.model.js";
import Membership from "../../src/modules/memberships/models/membership.model.js";
import requireOrganizationRole from "../../src/middleware/requireOrganizationRole.js";
import errorHandler from "../../src/middleware/errorHandler.js";
import { generateTestEmail } from "../helpers/fixtures.js";

const createUser = async () => {
  const passwordHash = await bcrypt.hash("TestPassword@123", 4);

  return User.create({
    firstName: "Test",
    lastName: "User",
    email: generateTestEmail(),
    passwordHash,
  });
};

const createOrganization = async (createdBy) => {
  return Organization.create({
    name: "Test Organization",
    slug: `test-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    createdBy,
  });
};

const buildAuthorizationApp = (userId, ...allowedRoles) => {
  const testApp = express();

  testApp.get(
    "/organizations/:organizationId",
    (req, res, next) => {
      req.user = { id: userId };
      next();
    },
    requireOrganizationRole(...allowedRoles),
    (req, res) => {
      res.status(200).json({
        success: true,
        organizationId: req.organization.id,
        role: req.membership.role,
      });
    }
  );

  testApp.use(errorHandler);

  return testApp;
};

describe("Organization tenant isolation", () => {
  it("allows an active organization owner", async () => {
    const owner = await createUser();
    const organization = await createOrganization(owner.id);

    await Membership.create({
      organization: organization.id,
      user: owner.id,
      role: "OWNER",
      status: "ACTIVE",
    });

    const response = await request(
      buildAuthorizationApp(owner.id, "OWNER", "ADMIN")
    ).get(`/organizations/${organization.id}`);

    expect(response.status).toBe(200);
    expect(response.body.role).toBe("OWNER");
  });

  it("blocks users who do not belong to the organization", async () => {
    const owner = await createUser();
    const outsider = await createUser();
    const organization = await createOrganization(owner.id);

    await Membership.create({
      organization: organization.id,
      user: owner.id,
      role: "OWNER",
      status: "ACTIVE",
    });

    const response = await request(
      buildAuthorizationApp(outsider.id, "OWNER", "ADMIN")
    ).get(`/organizations/${organization.id}`);

    expect(response.status).toBe(403);
  });

  it("blocks members whose role is not permitted", async () => {
    const staff = await createUser();
    const organization = await createOrganization(staff.id);

    await Membership.create({
      organization: organization.id,
      user: staff.id,
      role: "STAFF",
      status: "ACTIVE",
    });

    const response = await request(
      buildAuthorizationApp(staff.id, "OWNER", "ADMIN")
    ).get(`/organizations/${organization.id}`);

    expect(response.status).toBe(403);
  });

  it("blocks suspended memberships", async () => {
    const user = await createUser();
    const organization = await createOrganization(user.id);

    await Membership.create({
      organization: organization.id,
      user: user.id,
      role: "OWNER",
      status: "SUSPENDED",
    });

    const response = await request(
      buildAuthorizationApp(user.id, "OWNER")
    ).get(`/organizations/${organization.id}`);

    expect(response.status).toBe(403);
  });

  it("blocks access to suspended organizations", async () => {
    const owner = await createUser();
    const organization = await createOrganization(owner.id);

    await Membership.create({
      organization: organization.id,
      user: owner.id,
      role: "OWNER",
      status: "ACTIVE",
    });

    organization.status = "SUSPENDED";
    await organization.save();

    const response = await request(
      buildAuthorizationApp(owner.id, "OWNER")
    ).get(`/organizations/${organization.id}`);

    expect(response.status).toBe(403);
  });
});
