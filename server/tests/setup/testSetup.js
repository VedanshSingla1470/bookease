
import {
  beforeAll,
  afterAll,
  afterEach,
} from "vitest";

import {
  connectTestDatabase,
  clearTestDatabase,
  disconnectTestDatabase,
} from "./testDatabase.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "bookease-test-secret";
process.env.JWT_EXPIRES_IN = "1d";
process.env.CLIENT_URL = "http://localhost:5173";

beforeAll(async () => {
  await connectTestDatabase();
}, 60000);

afterEach(async () => {
  await clearTestDatabase();
});

afterAll(async () => {
  await disconnectTestDatabase();
}, 60000);
