import { describe, it, expect } from "vitest";
import request from "supertest";
import mongoose from "mongoose";

import app from "../../src/app.js";

describe("Booking security", () => {
  const organizationId = () => new mongoose.Types.ObjectId().toString();

  it("rejects booking creation without authentication", async () => {
    const response = await request(app)
      .post(`/api/v1/public/organizations/${organizationId()}/bookings`)
      .send({
        serviceId: new mongoose.Types.ObjectId().toString(),
        staffId: new mongoose.Types.ObjectId().toString(),
        startAt: new Date(Date.now() + 86400000).toISOString(),
      });

    expect(response.status).toBe(401);
  });

  it("rejects booking creation with an invalid JWT", async () => {
    const response = await request(app)
      .post(`/api/v1/public/organizations/${organizationId()}/bookings`)
      .set("Authorization", "Bearer invalid.token.value")
      .send({
        serviceId: new mongoose.Types.ObjectId().toString(),
        staffId: new mongoose.Types.ObjectId().toString(),
        startAt: new Date(Date.now() + 86400000).toISOString(),
      });

    expect(response.status).toBe(401);
  });
});
