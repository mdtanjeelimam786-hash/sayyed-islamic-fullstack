import mongoose from "mongoose";

const quranBookmarkSchema = new mongoose.Schema({
  surah: { type: Number, required: true },
  ayah: { type: Number, required: true },
  surahName: { type: String, default: "" },
  text: { type: String, default: "" },
  savedAt: { type: Date, default: Date.now }
}, { _id: false });

const hadithBookmarkSchema = new mongoose.Schema({
  id: { type: String, required: true },
  collection: { type: String, default: "" },
  reference: { type: String, default: "" },
  savedAt: { type: Date, default: Date.now }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, trim: true, maxlength: 80, default: "Member" },
  phone: { type: String, trim: true, sparse: true, unique: true },
  email: { type: String, trim: true, lowercase: true, sparse: true, unique: true },
  avatar: { type: String, default: "" },
  provider: { type: String, enum: ["google", "phone", "password"], required: true },
  passwordHash: { type: String, select: false },
  agreedToTermsAt: { type: Date },
  preferences: {
    city: { type: String, default: "Makkah, Saudi Arabia" },
    latitude: { type: Number, default: 21.4225 },
    longitude: { type: Number, default: 39.8262 },
    calculationMethod: { type: Number, default: 4 },
    reciter: { type: String, default: "ar.alafasy" },
    prayerNotifications: { type: Boolean, default: true },
    adhanReminderMinutes: { type: Number, default: 10 }
  },
  dhikr: {
    phrase: { type: String, default: "SubhanAllah" },
    count: { type: Number, default: 0, min: 0 },
    target: { type: Number, default: 100, min: 1 },
    totalLifetime: { type: Number, default: 0, min: 0 },
    lastResetDate: { type: String, default: "" }
  },
  bookmarks: {
    quran: { type: [quranBookmarkSchema], default: [] },
    hadith: { type: [hadithBookmarkSchema], default: [] }
  }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
