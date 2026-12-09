
import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";

let mongoReplicaSet;

export const connectTestDatabase = async () => {
  if (mongoose.connection.readyState !== 0) {
    return;
  }

mongoReplicaSet = await MongoMemoryReplSet.create({
  binary: {
    version: process.env.MONGOMS_VERSION || "8.0.0",
  },
  replSet: {
    count: 1,
    storageEngine: "wiredTiger",
  },
});

  const mongoUri = mongoReplicaSet.getUri();

  await mongoose.connect(mongoUri, {
    dbName: "bookease_test",
  });

  console.log("Connected to in-memory MongoDB replica set");
};

export const clearTestDatabase = async () => {
  if (mongoose.connection.readyState !== 1) {
    return;
  }

  const collections = Object.values(
    mongoose.connection.collections
  );

  await Promise.all(
    collections.map((collection) => collection.deleteMany({}))
  );
};

export const disconnectTestDatabase = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  if (mongoReplicaSet) {
    await mongoReplicaSet.stop();
    mongoReplicaSet = undefined;
  }
};
