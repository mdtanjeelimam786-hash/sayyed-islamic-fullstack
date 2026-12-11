import { Router } from "express";

const router = Router();
const cache = new Map();

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function setCached(key, value, ttlMs = 15 * 60 * 1000) {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

const ALLOWED_RECITERS = new Set([
  "ar.alafasy",
  "ar.abdulbasitmurattal",
  "ar.husary",
  "ar.minshawi",
  "ar.shaatree"
]);

async function fetchJsonWithTimeout(url, timeoutMs = 8000, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

router.get("/prayer-times", async (req, res, next) => {
  try {
    const { latitude, longitude, city, country = "", method = "2" } = req.query;
    const timestamp = Math.floor(Date.now() / 1000);
    const todayKey = new Date().toISOString().slice(0, 10);

    let url;
    let cacheKey;
    if (city && String(city).trim()) {
      const cleanCity = String(city).trim();
      const cleanCountry = String(country || "").trim();
      cacheKey = `pt:city:${cleanCity}:${cleanCountry}:${method}:${todayKey}`;
      url = `https://api.aladhan.com/v1/timingsByCity/${todayKey.split("-").reverse().join("-")}?city=${encodeURIComponent(cleanCity)}&country=${encodeURIComponent(cleanCountry)}&method=${encodeURIComponent(method)}`;
    } else if (Number.isFinite(Number(latitude)) && Number.isFinite(Number(longitude))) {
      const lat = Number(latitude).toFixed(3);
      const lon = Number(longitude).toFixed(3);
      cacheKey = `pt:geo:${lat}:${lon}:${method}:${todayKey}`;
      url = `https://api.aladhan.com/v1/timings/${timestamp}?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}&method=${encodeURIComponent(method)}`;
    } else {
      return res.status(400).json({ message: "City or latitude/longitude coordinates are required." });
    }

    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    try {
      const data = await fetchJsonWithTimeout(url);
      return res.json(setCached(cacheKey, data, 30 * 60 * 1000));
    } catch {
      return res.json({
        code: 200,
        fallback: true,
        data: {
          timings: {
            Fajr: "05:12",
            Sunrise: "06:34",
            Dhuhr: "12:24",
            Asr: "15:47",
            Maghrib: "17:32",
            Isha: "19:00"
          },
          date: {
            readable: new Date().toDateString(),
            hijri: {
              day: "1",
              month: { en: "Rajab", ar: "رَجَب" },
              year: "1448",
              designation: { abbreviated: "AH" }
            }
          },
          meta: { timezone: city || "Local Time", latitude: Number(latitude) || 21.4225, longitude: Number(longitude) || 39.8262 }
        }
      });
    }
  } catch (err) {
    next(err);
  }
});

router.get("/calendar", async (req, res, next) => {
  try {
    const now = new Date();
    const year = Number(req.query.year) || now.getFullYear();
    const month = Number(req.query.month) || now.getMonth() + 1;
    const lat = Number(req.query.latitude) || 21.4225;
    const lon = Number(req.query.longitude) || 39.8262;
    const method = Number(req.query.method) || 4;

    const cacheKey = `cal:${year}:${month}:${lat.toFixed(1)}:${lon.toFixed(1)}:${method}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    try {
      const data = await fetchJsonWithTimeout(
        `https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${lat}&longitude=${lon}&method=${method}`
      );
      return res.json(setCached(cacheKey, data, 6 * 60 * 60 * 1000));
    } catch {
      return res.json({ code: 200, fallback: true, data: [] });
    }
  } catch (err) {
    next(err);
  }
});

router.get("/hijri", async (_req, res) => {
  const now = new Date();
  const d = `${String(now.getDate()).padStart(2, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${now.getFullYear()}`;
  const cacheKey = `hijri:${d}`;
  const cached = getCached(cacheKey);
  if (cached) return res.json(cached);

  try {
    const data = await fetchJsonWithTimeout(`https://api.aladhan.com/v1/gToH/${d}`);
    return res.json(setCached(cacheKey, data, 6 * 60 * 60 * 1000));
  } catch {
    return res.json({ code: 200, fallback: true, data: null });
  }
});

router.get("/quran/surahs", async (_req, res, next) => {
  try {
    const cached = getCached("quran:surahs");
    if (cached) return res.json(cached);
    const data = await fetchJsonWithTimeout("https://api.alquran.cloud/v1/surah", 9000);
    res.json(setCached("quran:surahs", data, 24 * 60 * 60 * 1000));
  } catch (err) {
    next(err);
  }
});

router.get("/quran/surah/:number", async (req, res, next) => {
  try {
    const n = Number(req.params.number);
    if (!Number.isInteger(n) || n < 1 || n > 114) {
      return res.status(400).json({ message: "Surah number must be between 1 and 114." });
    }
    const requestedReciter = String(req.query.reciter || "ar.alafasy");
    const reciter = ALLOWED_RECITERS.has(requestedReciter) ? requestedReciter : "ar.alafasy";
    const cacheKey = `quran:surah:${n}:${reciter}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    const data = await fetchJsonWithTimeout(
      `https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,en.asad,${reciter}`,
      12000
    );
    res.json(setCached(cacheKey, data, 24 * 60 * 60 * 1000));
  } catch (err) {
    next(err);
  }
});

router.get("/quran/tafsir/:surah/:ayah", async (req, res) => {
  const surah = Number(req.params.surah);
  const ayah = Number(req.params.ayah);
  if (!Number.isInteger(surah) || !Number.isInteger(ayah) || surah < 1 || surah > 114 || ayah < 1) {
    return res.status(400).json({ message: "Invalid Surah or Ayah number." });
  }
  const cacheKey = `tafsir:${surah}:${ayah}`;
  const cached = getCached(cacheKey);
  if (cached) return res.json(cached);

  try {
    const data = await fetchJsonWithTimeout(
      `https://api.alquran.cloud/v1/ayah/${surah}:${ayah}/editions/quran-uthmani,en.asad,en.sahih,ar.muyassar`,
      9000
    );
    return res.json(setCached(cacheKey, data, 24 * 60 * 60 * 1000));
  } catch {
    return res.json({ code: 200, fallback: true, data: null });
  }
});

router.get("/mosques", async (req, res) => {
  const lat = Number(req.query.latitude);
  const lon = Number(req.query.longitude);

  const curatedMosques = [
    { id: "m-makkah", name: "Masjid al-Haram", city: "Makkah, Saudi Arabia", distanceKm: null, jummah: "12:25 PM", facilities: ["24/7 Access", "Wudu Area", "Quran Study", "Wheelchair Accessible"], lat: 21.4225, lon: 39.8262 },
    { id: "m-madinah", name: "Al-Masjid an-Nabawi", city: "Madinah, Saudi Arabia", distanceKm: null, jummah: "12:30 PM", facilities: ["24/7 Access", "Sisters Section", "Library", "Iftar Hosting"], lat: 24.4672, lon: 39.6112 },
    { id: "m-aqsa", name: "Masjid al-Aqsa", city: "Jerusalem", distanceKm: null, jummah: "12:15 PM", facilities: ["Historic Complex", "Halaqah Circles", "Islamic Library"], lat: 31.7761, lon: 35.2358 },
    { id: "m-zayed", name: "Sheikh Zayed Grand Mosque", city: "Abu Dhabi, UAE", distanceKm: null, jummah: "01:15 PM", facilities: ["Guided Tours", "Islamic Library", "Family Friendly"], lat: 24.4128, lon: 54.4750 },
    { id: "m-istanbul", name: "Sultan Ahmed (Blue) Mosque", city: "Istanbul, Türkiye", distanceKm: null, jummah: "01:10 PM", facilities: ["Historic Mosque", "Wudu Area", "Visitors Welcome"], lat: 41.0054, lon: 28.9768 }
  ];

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return res.json({ nearby: [], featured: curatedMosques });
  }

  const cacheKey = `mosques:${lat.toFixed(2)}:${lon.toFixed(2)}`;
  const cached = getCached(cacheKey);
  if (cached) return res.json(cached);

  try {
    const query = `[out:json][timeout:6];(node["amenity"="place_of_worship"]["religion"="muslim"](around:8000,${lat},${lon});way["amenity"="place_of_worship"]["religion"="muslim"](around:8000,${lat},${lon}););out center 15;`;
    const data = await fetchJsonWithTimeout("https://overpass-api.de/api/interpreter", 7000, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `data=${encodeURIComponent(query)}`
    });

    const toRad = d => (d * Math.PI) / 180;
    const haversine = (lat1, lon1, lat2, lon2) => {
      const R = 6371;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };

    const nearby = (data.elements || [])
      .map(el => {
        const mLat = el.lat ?? el.center?.lat;
        const mLon = el.lon ?? el.center?.lon;
        if (!Number.isFinite(mLat) || !Number.isFinite(mLon)) return null;
        return {
          id: `osm-${el.id}`,
          name: el.tags?.name || el.tags?.["name:en"] || "Local Mosque (Masjid)",
          city: el.tags?.["addr:street"] || el.tags?.["addr:city"] || "Nearby Community",
          distanceKm: Number(haversine(lat, lon, mLat, mLon).toFixed(2)),
          jummah: "1:15 PM",
          facilities: ["5 Daily Prayers", "Wudu Facilities"],
          lat: mLat,
          lon: mLon
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 12);

    const payload = { nearby, featured: curatedMosques };
    return res.json(setCached(cacheKey, payload, 30 * 60 * 1000));
  } catch {
    return res.json({ nearby: [], featured: curatedMosques });
  }
});

router.get("/events", (_req, res) => {
  const now = new Date();
  const day = now.getDay();
  const daysUntilFriday = (5 - day + 7) % 7;
  const nextFriday = new Date(now);
  nextFriday.setDate(now.getDate() + daysUntilFriday);

  const majorEvents = [
    { id: "jummah", title: "Jummah Mubarak", hijri: "Every Friday", date: nextFriday.toISOString(), category: "Weekly Gathering", description: "Friday congregational prayer, Surah Al-Kahf recitation, and sending abundant Salawat upon the Prophet ﷺ." },
    { id: "isra-miraj", title: "Isra wal Mi'raj", hijri: "27 Rajab 1448 AH", date: "2027-01-06T12:00:00Z", category: "Sacred Night", description: "Commemorating the Night Journey and Ascension of Prophet Muhammad ﷺ when the five daily prayers were gifted." },
    { id: "shaban", title: "Shab-e-Barat (Mid-Sha'ban)", hijri: "15 Sha'ban 1448 AH", date: "2027-01-24T12:00:00Z", category: "Night of Mercy", description: "A blessed night of sincere repentance, prayer, and seeking Allah's forgiveness before Ramadan." },
    { id: "ramadan", title: "1st of Ramadan", hijri: "1 Ramadan 1448 AH", date: "2027-02-08T12:00:00Z", category: "Holy Month", description: "The blessed month of fasting, Qur'an revelation, Taraweeh prayers, and spiritual renewal." },
    { id: "qadr", title: "Laylatul Qadr (27th Night)", hijri: "27 Ramadan 1448 AH", date: "2027-03-06T12:00:00Z", category: "Night of Power", description: "Better than a thousand months — dedicated to Tahajjud, Qur'an, and heartfelt du'a." },
    { id: "eid-fitr", title: "Eid-ul-Fitr", hijri: "1 Shawwal 1448 AH", date: "2027-03-10T12:00:00Z", category: "Major Festival", description: "Celebration of gratitude marking the completion of Ramadan with Eid prayer, Zakat al-Fitr, and family joy." },
    { id: "arafah", title: "Day of Arafah", hijri: "9 Dhul-Hijjah 1448 AH", date: "2027-05-16T12:00:00Z", category: "Pilgrimage Peak", description: "The greatest day of Hajj; fasting on this day expiates sins of the previous and coming year." },
    { id: "eid-adha", title: "Eid-ul-Adha", hijri: "10 Dhul-Hijjah 1448 AH", date: "2027-05-17T12:00:00Z", category: "Major Festival", description: "Festival of Sacrifice honoring Prophet Ibrahim's (AS) devotion, marked with Eid prayer and Qurbani charity." },
    { id: "hijri-new-year", title: "Islamic New Year", hijri: "1 Muharram 1449 AH", date: "2027-06-06T12:00:00Z", category: "New Year", description: "Beginning of the new Hijri lunar year commemorating the Hijrah to Madinah." },
    { id: "ashura", title: "Day of Ashura", hijri: "10 Muharram 1449 AH", date: "2027-06-15T12:00:00Z", category: "Day of Fasting", description: "Blessed day of fasting and gratitude commemorating Allah saving Prophet Musa (AS) and his people." },
    { id: "milad", title: "Milad-un-Nabi ﷺ", hijri: "12 Rabi' al-Awwal 1449 AH", date: "2027-08-15T12:00:00Z", category: "Seerah Remembrance", description: "Reflecting on the mercy, noble character, and prophetic teachings of Messenger Muhammad ﷺ." }
  ].sort((a, b) => new Date(a.date) - new Date(b.date));

  res.json({ events: majorEvents });
});

export default router;
