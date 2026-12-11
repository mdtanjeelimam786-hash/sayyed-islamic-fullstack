import { Router } from "express";
import requireAuth from "../middleware/auth.js";
import { findUserById, updateUserById } from "../repositories/userRepository.js";
import { hashPassword, verifyPassword } from "../utils/password.js";

const router = Router();

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.patch("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await updateUserById(req.userId, doc => {
      if (typeof req.body.name === "string" && req.body.name.trim()) {
        doc.name = req.body.name.trim().slice(0, 80);
      }
      if (typeof req.body.avatar === "string") {
        doc.avatar = req.body.avatar.trim().slice(0, 500);
      }
      if (typeof req.body.email === "string") {
        const email = req.body.email.trim().toLowerCase();
        if (!email) {
          doc.email = undefined;
        } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          doc.email = email;
        }
      }
      if (req.body.preferences && typeof req.body.preferences === "object") {
        const p = req.body.preferences;
        doc.preferences = doc.preferences || {};
        if (typeof p.city === "string") doc.preferences.city = p.city.trim().slice(0, 120);
        if (Number.isFinite(Number(p.latitude))) doc.preferences.latitude = Number(p.latitude);
        if (Number.isFinite(Number(p.longitude))) doc.preferences.longitude = Number(p.longitude);
        if (Number.isInteger(Number(p.calculationMethod))) doc.preferences.calculationMethod = Number(p.calculationMethod);
        if (typeof p.reciter === "string") doc.preferences.reciter = p.reciter.trim().slice(0, 60);
        if (typeof p.prayerNotifications === "boolean") doc.preferences.prayerNotifications = p.prayerNotifications;
        if (Number.isFinite(Number(p.adhanReminderMinutes))) doc.preferences.adhanReminderMinutes = Math.max(0, Math.min(60, Number(p.adhanReminderMinutes)));
      }
    });
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.post("/me/dhikr", requireAuth, async (req, res, next) => {
  try {
    const todayKey = new Date().toISOString().slice(0, 10);
    const user = await updateUserById(req.userId, doc => {
      doc.dhikr = doc.dhikr || { phrase: "SubhanAllah", count: 0, target: 100, totalLifetime: 0, lastResetDate: todayKey };
      if (typeof req.body.phrase === "string" && req.body.phrase.trim()) {
        doc.dhikr.phrase = req.body.phrase.trim().slice(0, 80);
      }
      if (Number.isFinite(Number(req.body.target)) && Number(req.body.target) >= 1) {
        doc.dhikr.target = Math.min(10000, Math.round(Number(req.body.target)));
      }
      if (Number.isFinite(Number(req.body.delta))) {
        const delta = Math.round(Number(req.body.delta));
        doc.dhikr.count = Math.max(0, (doc.dhikr.count || 0) + delta);
        if (delta > 0) doc.dhikr.totalLifetime = (doc.dhikr.totalLifetime || 0) + delta;
      } else if (Number.isFinite(Number(req.body.count))) {
        const nextCount = Math.max(0, Math.round(Number(req.body.count)));
        const diff = nextCount - (doc.dhikr.count || 0);
        doc.dhikr.count = nextCount;
        if (diff > 0) doc.dhikr.totalLifetime = (doc.dhikr.totalLifetime || 0) + diff;
      }
      doc.dhikr.lastResetDate = todayKey;
    });
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.post("/me/bookmarks/quran", requireAuth, async (req, res, next) => {
  try {
    const surah = Number(req.body.surah);
    const ayah = Number(req.body.ayah);
    if (!Number.isInteger(surah) || !Number.isInteger(ayah)) {
      return res.status(400).json({ message: "Surah and Ayah numbers are required." });
    }
    const user = await updateUserById(req.userId, doc => {
      doc.bookmarks = doc.bookmarks || { quran: [], hadith: [] };
      const list = doc.bookmarks.quran || [];
      const idx = list.findIndex(b => b.surah === surah && b.ayah === ayah);
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        list.unshift({
          surah,
          ayah,
          surahName: String(req.body.surahName || "").slice(0, 80),
          text: String(req.body.text || "").slice(0, 240),
          savedAt: new Date()
        });
      }
      doc.bookmarks.quran = list.slice(0, 100);
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.post("/me/bookmarks/hadith", requireAuth, async (req, res, next) => {
  try {
    const id = String(req.body.id || "").trim();
    if (!id) return res.status(400).json({ message: "Hadith ID is required." });
    const user = await updateUserById(req.userId, doc => {
      doc.bookmarks = doc.bookmarks || { quran: [], hadith: [] };
      const list = doc.bookmarks.hadith || [];
      const idx = list.findIndex(b => b.id === id);
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        list.unshift({
          id,
          collection: String(req.body.collection || "").slice(0, 80),
          reference: String(req.body.reference || "").slice(0, 120),
          savedAt: new Date()
        });
      }
      doc.bookmarks.hadith = list.slice(0, 100);
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.post("/me/password", requireAuth, async (req, res, next) => {
  try {
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");
    if (newPassword.length < 8) {
      return res.status(400).json({ message: "New password must be at least 8 characters." });
    }
    const existing = await findUserById(req.userId, { includePassword: true });
    if (!existing) return res.status(404).json({ message: "User not found." });
    if (existing.passwordHash) {
      const ok = await verifyPassword(currentPassword, existing.passwordHash);
      if (!ok) return res.status(401).json({ message: "Current password is incorrect." });
    }
    const passwordHash = await hashPassword(newPassword);
    const user = await updateUserById(req.userId, doc => {
      doc.passwordHash = passwordHash;
    });
    res.json({ message: "Password updated.", user });
  } catch (err) {
    next(err);
  }
});

export default router;
