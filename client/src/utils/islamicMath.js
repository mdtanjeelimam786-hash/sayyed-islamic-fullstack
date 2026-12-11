const KAABA_LAT = 21.422487;
const KAABA_LON = 39.826206;

export function calculateQiblaBearing(lat, lon) {
  const phi1 = (lat * Math.PI) / 180;
  const phi2 = (KAABA_LAT * Math.PI) / 180;
  const dLon = ((KAABA_LON - lon) * Math.PI) / 180;

  const y = Math.sin(dLon) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
  const brng = (Math.atan2(y, x) * 180) / Math.PI;
  return Math.round((brng + 360) % 360);
}

export function calculateDistanceToKaabaKm(lat, lon) {
  const R = 6371;
  const dLat = ((KAABA_LAT - lat) * Math.PI) / 180;
  const dLon = ((KAABA_LON - lon) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat * Math.PI) / 180) *
      Math.cos((KAABA_LAT * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function getCardinalDirection(deg) {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

export function cleanTime24(raw) {
  if (!raw) return null;
  const match = String(raw).match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return { hours: Number(match[1]), minutes: Number(match[2]) };
}

export function formatTime12h(raw) {
  const parsed = cleanTime24(raw);
  if (!parsed) return "—";
  const period = parsed.hours >= 12 ? "PM" : "AM";
  const h12 = parsed.hours % 12 || 12;
  return `${String(h12).padStart(2, "0")}:${String(parsed.minutes).padStart(2, "0")} ${period}`;
}

export function getNextPrayerInfo(timings, now = new Date()) {
  const order = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  if (!timings) {
    return { name: "Fajr", countdown: "01:24:17", targetTime: "05:12 AM" };
  }

  const nowSecs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  for (const name of order) {
    const parsed = cleanTime24(timings[name]);
    if (!parsed) continue;
    const prayerSecs = parsed.hours * 3600 + parsed.minutes * 60;
    if (prayerSecs > nowSecs) {
      const diff = prayerSecs - nowSecs;
      return {
        name,
        countdown: formatHMS(diff),
        targetTime: formatTime12h(timings[name])
      };
    }
  }

  // Next prayer is tomorrow's Fajr
  const fajr = cleanTime24(timings.Fajr) || { hours: 5, minutes: 12 };
  const fajrSecs = fajr.hours * 3600 + fajr.minutes * 60;
  const diff = 24 * 3600 - nowSecs + fajrSecs;
  return {
    name: "Fajr",
    countdown: formatHMS(diff),
    targetTime: formatTime12h(timings.Fajr)
  };
}

function formatHMS(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function getGregorianDateString(date = new Date()) {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export function getHijriDateFallback(date = new Date()) {
  try {
    const fmt = new Intl.DateTimeFormat("en-TN-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
    return fmt.format(date).replace("AH", "").trim() + " AH";
  } catch {
    return "Islamic Hijri Calendar";
  }
}
