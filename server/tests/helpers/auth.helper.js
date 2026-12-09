
import jwt from "jsonwebtoken";

export const generateAuthToken = (
  userId,
  additionalPayload = {}
) => {
  return jwt.sign(
    {
      sub: userId.toString(),
      ...additionalPayload,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    }
  );
};

export const generateExpiredToken = (userId) => {
  return jwt.sign(
    {
      sub: userId.toString(),
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "-1s",
    }
  );
};
