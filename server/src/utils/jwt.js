import crypto from "node:crypto";
import jwt from "jsonwebtoken";

const PLACEHOLDER_SECRETS = new Set([
  "",
  "replace_with_a_long_random_secret",
  "changeme",
  "secret"
]);

let ephemeralDevSecret = null;

export function getJwtSecret() {
  const configured = (process.env.JWT_SECRET || "").trim();
  if (configured && !PLACEHOLDER_SECRETS.has(configured)) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be set to a strong secret in production.");
  }
  if (!ephemeralDevSecret) {
    ephemeralDevSecret = crypto.randomBytes(32).toString("hex");
    console.warn("[SAYYED ISLAMIC] Using ephemeral dev JWT secret. Set JWT_SECRET in server/.env for persistent sessions.");
  }
  return ephemeralDevSecret;
}

export function signAuthToken(userId) {
  return jwt.sign({ sub: String(userId) }, getJwtSecret(), { expiresIn: "7d" });
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret());
}
