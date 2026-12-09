import { describe, it, expect } from "vitest";
import request from "supertest";
import bcrypt from "bcrypt";

import app from "../../src/app.js";
import User from "../../src/modules/users/models/user.model.js";
import { generateAuthToken } from "../helpers/auth.helper.js";
import { generateTestEmail } from "../helpers/fixtures.js";

const createUser = async (overrides = {}) => {
  const passwordHash = await bcrypt.hash("TestPassword@123", 4);

  return User.create({
    firstName: "Test",
    lastName: "User",
    email: generateTestEmail(),
    passwordHash,
    ...overrides,
  });
};

describe("Platform authorization", () => {
  it("allows a platform administrator to access the admin dashboard", async () => {
    const user = await createUser({
      platformRole: "PLATFORM_ADMIN",
    });

    const token = generateAuthToken(user.id, {
      platformRole: user.platformRole,
    });

    const response = await request(app)
      .get("/api/v1/platform-admin/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
  });

  it("prevents regular users from accessing platform admin routes", async () => {
    const user = await createUser({
      platformRole: "USER",
    });

    const token = generateAuthToken(user.id, {
      platformRole: user.platformRole,
    });

    const response = await request(app)
      .get("/api/v1/platform-admin/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
  });

  it("prevents suspended platform administrators from accessing admin routes", async () => {
    const user = await createUser({
      platformRole: "PLATFORM_ADMIN",
      status: "SUSPENDED",
    });

    const token = generateAuthToken(user.id, {
      platformRole: user.platformRole,
    });

    const response = await request(app)
      .get("/api/v1/platform-admin/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
  });
});
