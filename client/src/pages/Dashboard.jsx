import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Landmark,
  MapPin,
  Moon,
  Search,
  Sparkles,
  Sun,
  SunMedium,
  Sunset,
  X
} from "lucide-react";
import Layout from "../components/Layout";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { ASMA_UL_HUSNA } from "../data/asmaUlHusna";
import { DAILY_AYAHS } from "../data/islamicData";
import {
  CornerFiligree,
  DomeHeaderEmblem,
  QiblaCompassSVG,
  RubElHizbIcon,
  TasbeehIcon
} from "../components/IslamicOrnaments";
import {
  calculateQiblaBearing,
  formatTime12h,
  getNextPrayerInfo
} from "../utils/islamicMath";

const PRAYER_LIST = [
  { key: "Fajr", icon: Moon },
  { key: "Dhuhr", icon: Sun },
  { key: "Asr", icon: SunMedium },
  { key: "Maghrib", icon: Sunset },
  { key: "Isha", icon: Sparkles }
];

const DHIKR_PHRASES = ["SubhanAllah", "Alhamdulillah", "Allahu Akbar"];

export default function Dashboard() {
  const { user, updateDhikr } = useAuth();
  const navigate = useNavigate();

  const prefs = user?.preferences || {};
  const [coords, setCoords] = useState({
    lat: prefs.latitude || 21.4225,
    lon: prefs.longitude || 39.8262,
    city: prefs.city || "Makkah, Saudi Arabia"
  });
  const [timings, setTimings] = useState({
    Fajr: "05:12",
    Dhuhr: "12:24",
    Asr: "15:47",
    Maghrib: "17:32",
    Isha: "19:00"
  });
  const [now, setNow] = useState(() => new Date());
  const [events, setEvents] = useState([]);

  // Interactive card indexes & modals
  const [ayahIndex, setAyahIndex] = useState(0);
  const [nameIndex, setNameIndex] = useState(0);
  const [tafsirModalOpen, setTafsirModalOpen] = useState(false);
  const [namesModalOpen, setNamesModalOpen] = useState(false);
  const [nameSearch, setNameSearch] = useState("");
  const [dhikrBusy, setDhikrBusy] = useState(false);

  // Sync ticking clock every second for live countdown
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Attempt browser geolocation gently if user hasn't set custom location
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      pos => {
        setCoords(prev => ({
          ...prev,
          lat: pos.coords.latitude,
          lon: pos.coords.longitude
        }));
      },
      () => {},
      { timeout: 5000 }
    );
  }, []);

  // Load prayer times whenever coordinates change
  useEffect(() => {
    let active = true;
    api
      .get(`/islamic/prayer-times?latitude=${coords.lat}&longitude=${coords.lon}&method=${prefs.calculationMethod || 4}`)
      .then(res => {
        const t = res.data?.data?.timings;
        if (active && t) setTimings(t);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [coords.lat, coords.lon, prefs.calculationMethod]);

  // Load upcoming events
  useEffect(() => {
    api
      .get("/islamic/events")
      .then(res => setEvents(res.data?.events || []))
      .catch(() => {});
  }, []);

  const nextPrayer = useMemo(() => getNextPrayerInfo(timings, now), [timings, now]);
  const qiblaAngle = useMemo(() => calculateQiblaBearing(coords.lat, coords.lon), [coords.lat, coords.lon]);
  const currentAyah = DAILY_AYAHS[ayahIndex];
  const currentName = ASMA_UL_HUSNA[nameIndex];

  // Daily Dhikr progress
  const dhikrCount = user?.dhikr?.count ?? 0;
  const dhikrTarget = user?.dhikr?.target || 100;
  const dhikrPhrase = user?.dhikr?.phrase || "SubhanAllah";
  const dhikrPercent = Math.min(100, Math.round((dhikrCount / dhikrTarget) * 100));
  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - dhikrPercent / 100);

  const cycleDhikrPhrase = async () => {
    const idx = DHIKR_PHRASES.indexOf(dhikrPhrase);
    const nextPhrase = DHIKR_PHRASES[(idx + 1) % DHIKR_PHRASES.length];
    try {
      await updateDhikr({ phrase: nextPhrase });
    } catch {}
  };

  const quickIncrementDhikr = async () => {
    if (dhikrBusy) return;
    setDhikrBusy(true);
    try {
      await updateDhikr({ delta: 1 });
    } finally {
      setDhikrBusy(false);
    }
  };

  const filteredNames = useMemo(() => {
    const q = nameSearch.trim().toLowerCase();
    if (!q) return ASMA_UL_HUSNA;
    return ASMA_UL_HUSNA.filter(
      n =>
        n.transliteration.toLowerCase().includes(q) ||
        n.meaning.toLowerCase().includes(q) ||
        String(n.number) === q
    );
  }, [nameSearch]);

  const upcomingEventsPreview = events.slice(0, 2);

  return (
    <Layout>
      {/* HERO BANNER */}
      <div className="hero-banner-outer">
        <div className="hero-dome-crest">
          <DomeHeaderEmblem />
        </div>
        <section className="hero-banner">
          <CornerFiligree className="hero-corner-left" />
          <CornerFiligree className="hero-corner-right" />
          <div className="hero-content">
            <h2 className="hero-title">
              Your daily path
              <br />
              to <em>peace</em>
            </h2>
            <p className="hero-desc">
              Read the Qur&apos;an, increase your Imaan and get closer to Allah.
            </p>
            <Link to="/quran" className="gold-btn">
              <BookOpen size={17} />
              <span>Read Qur&apos;an</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </div>

      {/* 6-CARD LUXURY BENTO GRID */}
      <div className="dashboard-grid">
        {/* CARD 1: NEXT PRAYER */}
        <article className="lux-card">
          <div
            className="lux-card-bg"
            style={{
              backgroundImage:
                "linear-gradient(125deg, rgba(6,24,18,0.92) 35%, rgba(8,29,22,0.52) 100%), url('/images/prayer-mosque.jpg')"
            }}
          />
          <div className="card-header">
            <div className="card-title-group">
              <span className="card-title-icon">
                <Landmark size={18} />
              </span>
              <h3 className="card-title">Next Prayer</h3>
            </div>
            <Link to="/prayer-times" className="text-link-btn" title="Configure location & notifications">
              <MapPin size={13} />
            </Link>
          </div>

          <div className="prayer-hero-block">
            <div className="prayer-active-name">{nextPrayer.name}</div>
            <div className="prayer-countdown">{nextPrayer.countdown}</div>
          </div>

          <div className="prayer-rows">
            {PRAYER_LIST.map(({ key, icon: Icon }) => {
              const isCurrent = nextPrayer.name === key;
              return (
                <div key={key} className={`prayer-row ${isCurrent ? "current" : ""}`}>
                  <span className="prayer-row-left">
                    <Icon />
                    <span>{key}</span>
                  </span>
                  <span className="prayer-time-val">{formatTime12h(timings[key])}</span>
                </div>
              );
            })}
          </div>
        </article>

        {/* CARD 2: QIBLA DIRECTION */}
        <article className="lux-card">
          <div className="card-header">
            <div className="card-title-group">
              <span className="card-title-icon">
                <MapPin size={18} />
              </span>
              <h3 className="card-title">Qibla Direction</h3>
            </div>
          </div>

          <div className="qibla-card-body">
            <QiblaCompassSVG angle={qiblaAngle} size={140} />
            <div className="qibla-reading">
              Qibla is <strong>{qiblaAngle}&deg;</strong>
            </div>
            <Link to="/qibla" className="outline-gold-btn">
              <span>View Map</span>
              <BookOpen size={13} />
            </Link>
          </div>
        </article>

        {/* CARD 3: AYAH OF THE DAY */}
        <article className="lux-card">
          <div
            className="lux-card-bg"
            style={{
              backgroundImage:
                "linear-gradient(110deg, rgba(6,24,18,0.68) 0%, rgba(7,28,21,0.34) 100%), url('/images/ayah-lantern.jpg')"
            }}
          />
          <div className="card-corner-ornament" />

          <div className="card-header">
            <div className="card-title-group">
              <span className="card-title-icon">
                <BookOpen size={18} />
              </span>
              <h3 className="card-title">Ayah of the Day</h3>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className="text-link-btn"
                aria-label="Previous Ayah"
                onClick={() => setAyahIndex(i => (i - 1 + DAILY_AYAHS.length) % DAILY_AYAHS.length)}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                className="text-link-btn"
                aria-label="Next Ayah"
                onClick={() => setAyahIndex(i => (i + 1) % DAILY_AYAHS.length)}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="ayah-card-inner">
            <div className="ayah-arabic-text">{currentAyah.arabic}</div>
            <p className="ayah-translation">&ldquo;{currentAyah.translation}&rdquo;</p>
            <div className="ayah-reference">— {currentAyah.reference}</div>
            <button
              type="button"
              className="outline-gold-btn"
              onClick={() => setTafsirModalOpen(true)}
            >
              <span>Read Tafsir</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </article>

        {/* CARD 4: 99 NAMES OF ALLAH */}
        <article className="lux-card">
          <div
            className="lux-card-bg"
            style={{
              backgroundImage:
                "linear-gradient(100deg, rgba(7,27,20,0.8) 28%, rgba(7,27,20,0.32) 100%), url('/images/names-arch.jpg')"
            }}
          />
          <div className="card-header">
            <div className="card-title-group">
              <span className="card-title-icon">
                <RubElHizbIcon size={18} />
              </span>
              <h3 className="card-title">99 Names of Allah</h3>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className="text-link-btn"
                aria-label="Previous Name"
                onClick={() => setNameIndex(i => (i - 1 + ASMA_UL_HUSNA.length) % ASMA_UL_HUSNA.length)}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                className="text-link-btn"
                aria-label="Next Name"
                onClick={() => setNameIndex(i => (i + 1) % ASMA_UL_HUSNA.length)}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="names-card-body">
            <div className="names-arabic">{currentName.arabic}</div>
            <div className="names-translit">{currentName.transliteration}</div>
            <div className="names-meaning">{currentName.meaning}</div>
            <button
              type="button"
              className="outline-gold-btn"
              onClick={() => setNamesModalOpen(true)}
            >
              <span>Learn More</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </article>

        {/* CARD 5: DAILY DHIKR PROGRESS */}
        <article className="lux-card">
          <div
            className="lux-card-bg"
            style={{
              backgroundImage:
                "linear-gradient(100deg, rgba(7,27,20,0.92) 45%, rgba(7,27,20,0.28) 100%), url('/images/tasbeeh-beads.jpg')"
            }}
          />
          <div className="card-header">
            <div className="card-title-group">
              <span className="card-title-icon">
                <TasbeehIcon size={18} />
              </span>
              <h3 className="card-title">Daily Dhikr Progress</h3>
            </div>
            <button
              type="button"
              className="outline-gold-btn"
              style={{ padding: "3px 10px", fontSize: 11 }}
              onClick={quickIncrementDhikr}
              disabled={dhikrBusy}
              title="Tap to count +1"
            >
              +1
            </button>
          </div>

          <div className="dhikr-card-body">
            <div className="dhikr-ring-wrap">
              <svg width="98" height="98" viewBox="0 0 98 98">
                <defs>
                  <linearGradient id="dhikrTeal" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#14b8a6" />
                  </linearGradient>
                </defs>
                <circle
                  cx="49"
                  cy="49"
                  r={ringRadius}
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="9"
                  fill="none"
                />
                <circle
                  cx="49"
                  cy="49"
                  r={ringRadius}
                  stroke="url(#dhikrTeal)"
                  strokeWidth="9"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 49 49)"
                  style={{ transition: "stroke-dashoffset 0.35s ease" }}
                />
              </svg>
              <div className="dhikr-ring-center">{dhikrPercent}%</div>
            </div>

            <div className="dhikr-meta">
              <div className="dhikr-fraction">
                {dhikrCount} <span>/ {dhikrTarget}</span>
              </div>
              <button
                type="button"
                className="dhikr-phrase-pill"
                onClick={cycleDhikrPhrase}
                title="Click to cycle SubhanAllah / Alhamdulillah / Allahu Akbar"
              >
                {dhikrPhrase}
              </button>
              <Link to="/tasbeeh" className="gold-btn" style={{ padding: "7px 16px", fontSize: 12 }}>
                <span>Continue</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </article>

        {/* CARD 6: UPCOMING ISLAMIC EVENTS */}
        <article className="lux-card">
          <div
            className="lux-card-bg"
            style={{
              backgroundImage:
                "linear-gradient(125deg, rgba(6,24,18,0.93) 40%, rgba(8,29,22,0.5) 100%), url('/images/prayer-mosque.jpg')"
            }}
          />
          <div className="card-header">
            <div className="card-title-group">
              <span className="card-title-icon">
                <CalendarDays size={18} />
              </span>
              <h3 className="card-title">Upcoming Islamic Events</h3>
            </div>
            <Link to="/calendar" className="text-link-btn">
              <span>View All</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="events-list-card">
            {upcomingEventsPreview.map(ev => {
              const dt = new Date(ev.date);
              const dayNum = dt.toLocaleDateString("en-US", { day: "numeric" });
              const monthAbbr = dt.toLocaleDateString("en-US", { month: "short" });
              const fullStr = dt.toLocaleDateString("en-US", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
              });

              return (
                <div key={ev.id} className="event-item-row">
                  <div className="event-date-box">
                    <strong>{dayNum}</strong>
                    <span>{monthAbbr}</span>
                  </div>
                  <div className="event-info">
                    <h4>{ev.title}</h4>
                    <p>{fullStr}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </div>

      {/* TAFSIR MODAL */}
      {tafsirModalOpen && (
        <div className="modal-backdrop" onClick={() => setTafsirModalOpen(false)}>
          <div className="modal-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="eyebrow">TAFSIR &amp; REFLECTION</span>
                <h3 className="serif" style={{ margin: "4px 0 0", fontSize: 23 }}>
                  {currentAyah.reference}
                </h3>
              </div>
              <button
                type="button"
                className="close-icon-btn"
                onClick={() => setTafsirModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div
              className="arabic"
              style={{
                fontSize: 30,
                textAlign: "center",
                color: "#f5dc93",
                padding: "12px 0",
                lineHeight: 1.8
              }}
            >
              {currentAyah.arabic}
            </div>
            <p
              className="serif"
              style={{
                fontStyle: "italic",
                fontSize: 17,
                textAlign: "center",
                color: "#eef2ea",
                margin: "0 0 18px"
              }}
            >
              &ldquo;{currentAyah.translation}&rdquo;
            </p>
            <div
              style={{
                padding: 16,
                borderRadius: 12,
                background: "rgba(223,184,96,0.07)",
                border: "1px solid rgba(223,184,96,0.22)",
                fontSize: 13.5,
                lineHeight: 1.75,
                color: "#d4dfd6"
              }}
            >
              {currentAyah.tafsir}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
              <button
                type="button"
                className="gold-btn"
                onClick={() => {
                  setTafsirModalOpen(false);
                  navigate(`/quran?surah=${currentAyah.surah}`);
                }}
              >
                <BookOpen size={15} />
                <span>Open Surah in Al-Qur&apos;an</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 99 NAMES OF ALLAH MODAL */}
      {namesModalOpen && (
        <div className="modal-backdrop" onClick={() => setNamesModalOpen(false)}>
          <div className="modal-panel" style={{ width: "min(100%, 880px)" }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="eyebrow">ASMA-UL-HUSNA</span>
                <h3 className="serif" style={{ margin: "4px 0 0", fontSize: 24 }}>
                  99 Beautiful Names of Allah
                </h3>
              </div>
              <button
                type="button"
                className="close-icon-btn"
                onClick={() => setNamesModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ position: "relative", marginBottom: 16 }}>
              <Search
                size={16}
                style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#dfb860" }}
              />
              <input
                className="lux-input"
                style={{ paddingLeft: 38 }}
                placeholder="Search by name, number, or meaning (e.g. Mercy, Rahman, 1)..."
                value={nameSearch}
                onChange={e => setNameSearch(e.target.value)}
              />
            </div>

            <div className="grid-auto" style={{ maxHeight: "55vh", overflowY: "auto", paddingRight: 4 }}>
              {filteredNames.map(item => (
                <div
                  key={item.number}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    border: "1px solid rgba(223,184,96,0.22)",
                    background: "rgba(9, 32, 24, 0.85)"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#dfb860",
                        border: "1px solid rgba(223,184,96,0.3)",
                        borderRadius: 6,
                        padding: "2px 8px"
                      }}
                    >
                      #{item.number}
                    </span>
                    <span className="arabic" style={{ fontSize: 26, color: "#f8e29b" }}>
                      {item.arabic}
                    </span>
                  </div>
                  <div className="serif" style={{ fontSize: 16, fontWeight: 600, marginTop: 6, color: "#faf7ec" }}>
                    {item.transliteration}
                  </div>
                  <div style={{ fontSize: 12, color: "#dfb860", fontWeight: 600, margin: "2px 0 6px" }}>
                    {item.meaning}
                  </div>
                  <p style={{ margin: 0, fontSize: 11.5, lineHeight: 1.55, color: "#b6c7bd" }}>
                    {item.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
