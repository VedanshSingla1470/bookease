
import { randomUUID } from "node:crypto";

export const generateTestEmail = () => {
  return `test-${randomUUID()}@bookease.test`;
};

export const generateTestName = (prefix = "Test") => {
  return `${prefix}-${randomUUID().slice(0, 8)}`;
};

export const createTestUserPayload = (overrides = {}) => ({
  firstName: "Test",
  lastName: "User",
  email: generateTestEmail(),
  password: "TestPassword@123",
  ...overrides,
});
