import crypto from "crypto";
import bcrypt from "bcryptjs";

export const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
};

export const hashRefreshToken = async (token) => {
  return bcrypt.hash(token, 12);
};

export const digestRefreshToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};
