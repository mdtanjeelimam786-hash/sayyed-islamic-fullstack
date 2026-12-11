import { Router } from "express";
import { OAuth2Client } from "google-auth-library";
import twilio from "twilio";
import {
  createUser,
  findUserByIdentifier,
  upsertUserByFilter
} from "../repositories/userRepository.js";
import { isMongoMode } from "../config/db.js";
import { signAuthToken } from "../utils/jwt.js";
import { hashPassword, verifyPassword } from "../utils/password.js";

const router = Router();

function isConfiguredValue(val, placeholderPrefix) {
  const s = (val || "").trim();
  return Boolean(s && !s.startsWith(placeholderPrefix) && !s.includes("xxxx") && s !== "missing-client-id");
}

function getGoogleClientId() {
  const id = (process.env.GOOGLE_CLIENT_ID || "").trim();
  return isConfiguredValue(id, "your_google_oauth") ? id : "";
}

function isTwilioConfigured() {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE_SID } = process.env;
  return (
    isConfiguredValue(TWILIO_ACCOUNT_SID, "ACxxxx") &&
    isConfiguredValue(TWILIO_AUTH_TOKEN, "your_twilio") &&
    isConfiguredValue(TWILIO_VERIFY_SERVICE_SID, "VAxxxx")
  );
}

function getTwilioClient() {
  if (!isTwilioConfigured()) {
    throw Object.assign(
      new Error("Phone OTP SMS provider is not configured. Add Twilio Verify credentials to server/.env, or sign in with Google or Password."),
      { status: 503 }
    );
  }
  return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

const publicUser = user => ({
  id: user.id,
  name: user.name,
  email: user.email || "",
  phone: user.phone || "",
  avatar: user.avatar || "",
  provider: user.provider,
  preferences: user.preferences,
  dhikr: user.dhikr,
  bookmarks: user.bookmarks
});

router.get("/config", (_req, res) => {
  res.json({
    googleEnabled: Boolean(getGoogleClientId()),
    otpEnabled: isTwilioConfigured(),
    passwordEnabled: true,
    dbMode: isMongoMode() ? "mongodb" : "local-dev"
  });
});

router.post("/google", async (req, res, next) => {
  try {
    const clientId = getGoogleClientId();
    if (!clientId) {
      return res.status(503).json({ message: "Google sign-in is not configured on the server." });
    }
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ message: "Google credential is required." });
    }
    const googleClient = new OAuth2Client(clientId);
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: clientId });
    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email_verified) {
      return res.status(401).json({ message: "Google account could not be verified." });
    }
    const email = payload.email.toLowerCase();
    const user = await upsertUserByFilter(
      { email },
      { name: payload.name || "Member", avatar: payload.picture || "", provider: "google" },
      { email, agreedToTermsAt: new Date() }
    );
    res.json({ token: signAuthToken(user.id), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/otp/send", async (req, res, next) => {
  try {
    const phone = String(req.body.phone || "").trim();
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      return res.status(400).json({ message: "Enter a valid phone number with country code, e.g. +919876543210." });
    }
    const client = getTwilioClient();
    const result = await client.verify.v2
      .services(process.env.TWILIO_VERIFY_SERVICE_SID)
      .verifications.create({ to: phone, channel: "sms" });
    res.json({ message: "Verification code sent via SMS.", status: result.status });
  } catch (err) {
    next(err);
  }
});

router.post("/otp/verify", async (req, res, next) => {
  try {
    const phone = String(req.body.phone || "").trim();
    const code = String(req.body.code || "").trim();
    const name = String(req.body.name || "").trim().slice(0, 80);
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!/^\+[1-9]\d{7,14}$/.test(phone) || !/^\d{4,8}$/.test(code)) {
      return res.status(400).json({ message: "Enter a valid phone number and 6-digit verification code." });
    }
    const client = getTwilioClient();
    const result = await client.verify.v2
      .services(process.env.TWILIO_VERIFY_SERVICE_SID)
      .verificationChecks.create({ to: phone, code });
    if (result.status !== "approved") {
      return res.status(401).json({ message: "Incorrect or expired verification code." });
    }

    const setFields = { provider: "phone" };
    if (name) setFields.name = name;
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) setFields.email = email;

    const user = await upsertUserByFilter(
      { phone },
      setFields,
      { phone, name: name || "Member", agreedToTermsAt: new Date() }
    );
    res.json({ token: signAuthToken(user.id), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim().slice(0, 80);
    const phone = String(req.body.phone || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const agreedToTerms = Boolean(req.body.agreedToTerms);

    if (!name || name.length < 2) {
      return res.status(400).json({ message: "Please enter your full name (at least 2 characters)." });
    }
    if (!agreedToTerms) {
      return res.status(400).json({ message: "Please agree to the Terms & Privacy Policy to create an account." });
    }
    if (!phone && !email) {
      return res.status(400).json({ message: "Please enter a phone number or email address." });
    }
    if (phone && !/^\+[1-9]\d{7,14}$/.test(phone)) {
      return res.status(400).json({ message: "Enter a valid phone number with country code." });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long." });
    }

    const existing = await findUserByIdentifier({ email: email || null, phone: phone || null });
    if (existing) {
      return res.status(409).json({ message: "An account with that email or phone number already exists." });
    }

    const passwordHash = await hashPassword(password);
    const user = await createUser({
      name,
      phone: phone || undefined,
      email: email || undefined,
      provider: "password",
      passwordHash,
      agreedToTermsAt: new Date()
    });

    res.status(201).json({ token: signAuthToken(user.id), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const identifier = String(req.body.identifier || "").trim();
    const password = String(req.body.password || "");
    if (!identifier || !password) {
      return res.status(400).json({ message: "Please provide your email/phone and password." });
    }

    const isEmail = identifier.includes("@");
    const user = await findUserByIdentifier(
      isEmail ? { email: identifier } : { phone: identifier },
      { includePassword: true }
    );

    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: "Invalid credentials or account uses Google/OTP login." });
    }

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: "Incorrect password. Please try again." });
    }

    res.json({ token: signAuthToken(user.id), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

export default router;
