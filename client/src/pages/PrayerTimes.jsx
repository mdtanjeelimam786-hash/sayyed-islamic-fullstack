import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  Clock3,
  LocateFixed,
  MapPin,
  Moon,
  Sparkles,
  Sun,
  SunMedium,
  Sunrise,
  Sunset,
  Volume2
} from "lucide-react";
import Layout from "../components/Layout";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { CALCULATION_METHODS, WORLD_CITIES } from "../data/islamicData";
import { formatTime12h, getNextPrayerInfo } from "../utils/islamicMath";

const ROWS = [
  { key: "Fajr", label: "Fajr (Dawn)", icon: Moon },
  { key: "Sunrise", label: "Sunrise (Shuruq)", icon: Sunrise },
  { key: "Dhuhr", label: "Dhuhr (Noon)", icon: Sun },
  { key: "Asr", label: "Asr (Afternoon)", icon: SunMedium },
  { key: "Maghrib", label: "Maghrib (Sunset)", icon: Sunset },
  { key: "Isha", label: "Isha (Night)", icon: Sparkles }
];

export default function PrayerTimes() {
  const { user, updateUser } = useAuth();
  const prefs = user?.preferences || {};

  const [cityName, setCityName] = useState(prefs.city || "Makkah, Saudi Arabia");
  const [coords, setCoords] = useState({
    lat: prefs.latitude || 21.4225,
    lon: prefs.longitude || 39.8262
  });
  const [method, setMethod] = useState(prefs.calculationMethod || 4);
  const [timings, setTimings] = useState(null);
  const [hijri, setHijri] = useState("");
  const [now, setNow] = useState(() => new Date());
  const [customCity, setCustomCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const fetchByCoords = async (lat, lon, calcMethod, label) => {
    setLoading(true);
    setStatusMsg("");
    try {
      const res = await api.get(
        `/islamic/prayer-times?latitude=${lat}&longitude=${lon}&method=${calcMethod}`
      );
      const data = res.data?.data;
      if (data?.timings) setTimings(data.timings);
      if (data?.date?.hijri) {
        const h = data.date.hijri;
        setHijri(`${h.day} ${h.month?.en} ${h.year} AH`);
      }
      if (label) setCityName(label);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchByCoords(coords.lat, coords.lon, method);
  }, [coords.lat, coords.lon, method]);

  const handleCitySearch = async e => {
    e.preventDefault();
    if (!customCity.trim()) return;
    setLoading(true);
    setStatusMsg("");
    try {
      const res = await api.get(
        `/islamic/prayer-times?city=${encodeURIComponent(customCity.trim())}&method=${method}`
      );
      const data = res.data?.data;
      if (data?.timings) {
        setTimings(data.timings);
        setCityName(customCity.trim());
        if (data.meta?.latitude && data.meta?.longitude) {
          setCoords({ lat: data.meta.latitude, lon: data.meta.longitude });
        }
        await updateUser({
          preferences: {
            city: customCity.trim(),
            latitude: data.meta?.latitude || coords.lat,
            longitude: data.meta?.longitude || coords.lon,
            calculationMethod: method
          }
        }).catch(() => {});
      }
    } catch {
      setStatusMsg("Could not find prayer times for that city.");
    } finally {
      setLoading(false);
    }
  };

  const detectGps = () => {
    if (!navigator.geolocation) {
      return setStatusMsg("Geolocation is not supported in this browser.");
    }
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setCoords({ lat, lon });
        setCityName(`GPS (${lat.toFixed(2)}, ${lon.toFixed(2)})`);
        await updateUser({
          preferences: { city: "Current GPS Location", latitude: lat, longitude: lon }
        }).catch(() => {});
        setStatusMsg("Updated prayer times to your live GPS coordinates.");
      },
      () => setStatusMsg("Location permission was denied. Choose a city below instead.")
    );
  };

  const playGentleAdhanChime = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.22);
        gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + i * 0.22 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.22 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.22);
        osc.stop(ctx.currentTime + i * 0.22 + 0.6);
      });
    } catch {}
  };

  const enableBrowserNotifications = async () => {
    if (typeof Notification === "undefined") {
      return setStatusMsg("Browser notifications are unavailable here.");
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === "granted") {
      new Notification("SAYYED ISLAMIC", {
        body: `Prayer reminders enabled for ${cityName}. Next prayer: ${nextPrayer.name} at ${nextPrayer.targetTime}`
      });
      await updateUser({ preferences: { prayerNotifications: true } }).catch(() => {});
      setStatusMsg("Prayer reminders enabled!");
    }
  };

  const nextPrayer = useMemo(() => getNextPrayerInfo(timings, now), [timings, now]);

  return (
    <Layout>
      <div className="page-banner">
        <div>
          <span className="eyebrow">
            <Clock3 size={13} /> DAILY SALAH SCHEDULE
          </span>
          <h1>Prayer Times</h1>
          <p>
            Accurate astronomical prayer calculations for <strong>{cityName}</strong>
            {hijri ? ` • ${hijri}` : ""}
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button type="button" className="outline-gold-btn" onClick={detectGps}>
            <LocateFixed size={15} />
            <span>Use Live GPS</span>
          </button>
          <button type="button" className="outline-gold-btn" onClick={playGentleAdhanChime}>
            <Volume2 size={15} />
            <span>Test Chime</span>
          </button>
          <button type="button" className="gold-btn" onClick={enableBrowserNotifications}>
            <Bell size={15} />
            <span>{notifPermission === "granted" ? "Reminders On" : "Enable Alerts"}</span>
          </button>
        </div>
      </div>

      <div className="grid-2">
        {/* Left: Countdown + Controls */}
        <section className="panel-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <span className="eyebrow">UPCOMING PRAYER</span>
              <h2 className="serif" style={{ fontSize: 34, margin: "6px 0 4px" }}>
                {nextPrayer.name}
              </h2>
              <p style={{ margin: 0, fontSize: 13, color: "#9eb3a7" }}>
                Scheduled at <strong style={{ color: "#f0d78c" }}>{nextPrayer.targetTime}</strong>
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <span className="eyebrow">TIME REMAINING</span>
              <div className="prayer-countdown" style={{ fontSize: 34 }}>
                {nextPrayer.countdown}
              </div>
            </div>
          </div>

          <form onSubmit={handleCitySearch} style={{ marginTop: 22 }}>
            <label className="field-label" htmlFor="city-search-input">
              Search Any City Worldwide
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                id="city-search-input"
                className="lux-input"
                placeholder="e.g. Dubai, London, Delhi, Istanbul..."
                value={customCity}
                onChange={e => setCustomCity(e.target.value)}
              />
              <button type="submit" className="gold-btn" disabled={loading}>
                Update
              </button>
            </div>
          </form>

          <label className="field-label" htmlFor="quick-city-select">
            Quick City Selection
          </label>
          <select
            id="quick-city-select"
            className="lux-select"
            value={cityName}
            onChange={e => {
              const found = WORLD_CITIES.find(c => c.name === e.target.value);
              if (found) {
                setCityName(found.name);
                setCoords({ lat: found.lat, lon: found.lon });
                setMethod(found.method);
                updateUser({
                  preferences: {
                    city: found.name,
                    latitude: found.lat,
                    longitude: found.lon,
                    calculationMethod: found.method
                  }
                }).catch(() => {});
              }
            }}
          >
            <option value={cityName}>{cityName}</option>
            {WORLD_CITIES.map(c => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <label className="field-label" htmlFor="calc-method-select">
            Calculation Authority
          </label>
          <select
            id="calc-method-select"
            className="lux-select"
            value={method}
            onChange={e => {
              const nextM = Number(e.target.value);
              setMethod(nextM);
              updateUser({ preferences: { calculationMethod: nextM } }).catch(() => {});
            }}
          >
            {CALCULATION_METHODS.map(m => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          {statusMsg && <div className="alert-info">{statusMsg}</div>}
        </section>

        {/* Right: Daily Timings Table */}
        <section className="panel-card">
          <div className="card-header">
            <div className="card-title-group">
              <MapPin size={18} style={{ color: "#dfb860" }} />
              <h3 className="card-title">Today&apos;s Prayer Schedule</h3>
            </div>
            <span style={{ fontSize: 12, color: "#dfb860" }}>{loading ? "Updating…" : cityName}</span>
          </div>

          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {ROWS.map(({ key, label, icon: Icon }) => {
              const isCurrent = nextPrayer.name === key;
              return (
                <div
                  key={key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "14px 16px",
                    borderRadius: 12,
                    border: isCurrent
                      ? "1px solid rgba(240,215,140,0.65)"
                      : "1px solid rgba(223,184,96,0.16)",
                    background: isCurrent
                      ? "linear-gradient(95deg, rgba(22, 92, 66, 0.85), rgba(10, 38, 28, 0.7))"
                      : "rgba(5, 22, 16, 0.55)"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Icon size={18} style={{ color: isCurrent ? "#f8e3a1" : "#dfb860" }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14, color: "#f9f6ea" }}>{label}</div>
                      {isCurrent && (
                        <div style={{ fontSize: 11, color: "#dfb860" }}>Next Upcoming Prayer</div>
                      )}
                    </div>
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: isCurrent ? "#f9e7ac" : "#e7e4d7" }}>
                    {formatTime12h(timings?.[key])}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </Layout>
  );
}
