import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import User from "../models/User.js";
import { isMongoMode } from "../config/db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEV_DB_PATH = path.resolve(__dirname, "../../.dev-db.json");

const DEFAULT_PREFERENCES = {
  city: "Makkah, Saudi Arabia",
  latitude: 21.4225,
  longitude: 39.8262,
  calculationMethod: 4,
  reciter: "ar.alafasy",
  prayerNotifications: true,
  adhanReminderMinutes: 10
};

const DEFAULT_DHIKR = {
  phrase: "SubhanAllah",
  count: 0,
  target: 100,
  totalLifetime: 0,
  lastResetDate: ""
};

function normalizeUserRecord(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  return {
    id: String(obj._id || obj.id),
    name: obj.name || "Member",
    email: obj.email || "",
    phone: obj.phone || "",
    avatar: obj.avatar || "",
    provider: obj.provider || "password",
    preferences: { ...DEFAULT_PREFERENCES, ...(obj.preferences || {}) },
    dhikr: { ...DEFAULT_DHIKR, ...(obj.dhikr || {}) },
    bookmarks: {
      quran: Array.isArray(obj.bookmarks?.quran) ? obj.bookmarks.quran : [],
      hadith: Array.isArray(obj.bookmarks?.hadith) ? obj.bookmarks.hadith : []
    },
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt
  };
}

function readDevStore() {
  try {
    if (!fs.existsSync(DEV_DB_PATH)) {
      return { users: [] };
    }
    const raw = fs.readFileSync(DEV_DB_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return { users: Array.isArray(parsed.users) ? parsed.users : [] };
  } catch {
    return { users: [] };
  }
}

function writeDevStore(data) {
  fs.writeFileSync(DEV_DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

function applyDefaults(payload) {
  const now = new Date().toISOString();
  return {
    _id: crypto.randomUUID(),
    name: payload.name || "Member",
    email: payload.email ? payload.email.toLowerCase() : undefined,
    phone: payload.phone || undefined,
    avatar: payload.avatar || "",
    provider: payload.provider || "password",
    passwordHash: payload.passwordHash,
    agreedToTermsAt: payload.agreedToTermsAt || now,
    preferences: { ...DEFAULT_PREFERENCES, ...(payload.preferences || {}) },
    dhikr: { ...DEFAULT_DHIKR, ...(payload.dhikr || {}) },
    bookmarks: {
      quran: payload.bookmarks?.quran || [],
      hadith: payload.bookmarks?.hadith || []
    },
    createdAt: now,
    updatedAt: now
  };
}

export async function findUserById(id, { includePassword = false } = {}) {
  if (isMongoMode()) {
    const query = User.findById(id);
    if (includePassword) query.select("+passwordHash");
    const doc = await query;
    if (!doc) return null;
    const result = normalizeUserRecord(doc);
    if (includePassword) result.passwordHash = doc.passwordHash;
    return result;
  }

  const store = readDevStore();
  const found = store.users.find(u => String(u._id) === String(id));
  if (!found) return null;
  const result = normalizeUserRecord(found);
  if (includePassword) result.passwordHash = found.passwordHash;
  return result;
}

export async function findUserByIdentifier({ email, phone }, { includePassword = false } = {}) {
  const normalizedEmail = email ? email.trim().toLowerCase() : null;
  const normalizedPhone = phone ? phone.trim() : null;

  if (isMongoMode()) {
    const clauses = [];
    if (normalizedEmail) clauses.push({ email: normalizedEmail });
    if (normalizedPhone) clauses.push({ phone: normalizedPhone });
    if (!clauses.length) return null;

    const query = User.findOne(clauses.length === 1 ? clauses[0] : { $or: clauses });
    if (includePassword) query.select("+passwordHash");
    const doc = await query;
    if (!doc) return null;
    const result = normalizeUserRecord(doc);
    if (includePassword) result.passwordHash = doc.passwordHash;
    return result;
  }

  const store = readDevStore();
  const found = store.users.find(u =>
    (normalizedEmail && u.email === normalizedEmail) ||
    (normalizedPhone && u.phone === normalizedPhone)
  );
  if (!found) return null;
  const result = normalizeUserRecord(found);
  if (includePassword) result.passwordHash = found.passwordHash;
  return result;
}

export async function createUser(payload) {
  if (isMongoMode()) {
    const doc = await User.create({
      name: payload.name,
      email: payload.email ? payload.email.toLowerCase() : undefined,
      phone: payload.phone || undefined,
      avatar: payload.avatar || "",
      provider: payload.provider,
      passwordHash: payload.passwordHash,
      agreedToTermsAt: payload.agreedToTermsAt || new Date()
    });
    return normalizeUserRecord(doc);
  }

  const store = readDevStore();
  const record = applyDefaults(payload);
  store.users.push(record);
  writeDevStore(store);
  return normalizeUserRecord(record);
}

export async function upsertUserByFilter(filter, setFields, setOnInsertFields = {}) {
  if (isMongoMode()) {
    const doc = await User.findOneAndUpdate(
      filter,
      { $set: setFields, $setOnInsert: setOnInsertFields },
      { new: true, upsert: true, runValidators: true }
    );
    return normalizeUserRecord(doc);
  }

  const store = readDevStore();
  const keys = Object.keys(filter);
  const idx = store.users.findIndex(u => keys.every(k => u[k] === filter[k]));
  const now = new Date().toISOString();

  if (idx >= 0) {
    store.users[idx] = {
      ...store.users[idx],
      ...setFields,
      updatedAt: now
    };
    writeDevStore(store);
    return normalizeUserRecord(store.users[idx]);
  }

  const created = applyDefaults({ ...setOnInsertFields, ...setFields });
  store.users.push(created);
  writeDevStore(store);
  return normalizeUserRecord(created);
}

export async function updateUserById(id, updater) {
  if (isMongoMode()) {
    const doc = await User.findById(id);
    if (!doc) return null;
    await updater(doc);
    await doc.save();
    return normalizeUserRecord(doc);
  }

  const store = readDevStore();
  const idx = store.users.findIndex(u => String(u._id) === String(id));
  if (idx < 0) return null;
  const target = store.users[idx];
  await updater(target);
  target.updatedAt = new Date().toISOString();
  store.users[idx] = target;
  writeDevStore(store);
  return normalizeUserRecord(target);
}
