import { describe, it, expect } from "vitest";
import request from "supertest";
import bcrypt from "bcrypt";

import app from "../../src/app.js";
import User from "../../src/modules/users/models/user.model.js";
import { generateAuthToken } from "../helpers/auth.helper.js";
import { generateTestEmail } from "../helpers/fixtures.js";

const PASSWORD = "TestPassword@123";

const createUser = async (overrides = {}) => {
  const passwordHash = await bcrypt.hash(PASSWORD, 4);

  return User.create({
    firstName: "Test",
    lastName: "User",
    email: generateTestEmail(),
    passwordHash,
    ...overrides,
  });
};

describe("Authentication security", () => {
  it("registers a new account", async () => {
    const email = generateTestEmail();

    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        firstName: "Test",
        lastName: "User",
        email,
        password: PASSWORD,
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe(email);
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.data.user.passwordHash).toBeUndefined();
  });

  it("rejects duplicate email registration", async () => {
    const email = generateTestEmail();

    await request(app)
      .post("/api/v1/auth/register")
      .send({
        firstName: "Test",
        lastName: "User",
        email,
        password: PASSWORD,
      });

    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        firstName: "Another",
        lastName: "User",
        email,
        password: PASSWORD,
      });

    expect(response.status).toBe(409);
  });

  it("rejects invalid registration data", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({
        firstName: "T",
        lastName: "",
        email: "not-an-email",
        password: "weak",
      });

    expect(response.status).toBe(400);
  });

  it("logs in with valid credentials", async () => {
    const user = await createUser();

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: user.email,
        password: PASSWORD,
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toBeTruthy();
  });

  it("rejects an incorrect password", async () => {
    const user = await createUser();

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: user.email,
        password: "WrongPassword@123",
      });

    expect(response.status).toBe(401);
  });

  it("rejects login for suspended accounts", async () => {
    const user = await createUser({ status: "SUSPENDED" });

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: user.email,
        password: PASSWORD,
      });

    expect(response.status).toBe(403);
  });

  it("rejects requests without an authentication token", async () => {
    const response = await request(app)
      .get("/api/v1/platform-admin/dashboard");

    expect(response.status).toBe(401);
  });

  it("rejects requests with an invalid JWT", async () => {
    const response = await request(app)
      .get("/api/v1/platform-admin/dashboard")
      .set("Authorization", "Bearer invalid.token.value");

    expect(response.status).toBe(401);
  });
});
