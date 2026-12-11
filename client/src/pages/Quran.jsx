import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Bookmark,
  BookOpen,
  Pause,
  Play,
  Search,
  Sparkles,
  Volume2
} from "lucide-react";
import Layout from "../components/Layout";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { QURAN_RECITERS } from "../data/islamicData";

export default function Quran() {
  const { user, toggleQuranBookmark } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [surahs, setSurahs] = useState([]);
  const [query, setQuery] = useState("");
  const [revelationFilter, setRevelationFilter] = useState("All");
  const [selectedSurah, setSelectedSurah] = useState(() => Number(searchParams.get("surah")) || 1);
  const [surahData, setSurahData] = useState(null);
  const [reciter, setReciter] = useState(user?.preferences?.reciter || "ar.alafasy");

  const [loadingList, setLoadingList] = useState(true);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [error, setError] = useState("");

  // Audio playback
  const audioRef = useRef(null);
  const [playingAyahIdx, setPlayingAyahIdx] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Tafsir inspection
  const [tafsirAyah, setTafsirAyah] = useState(null);
  const [tafsirText, setTafsirText] = useState("");
  const [tafsirLoading, setTafsirLoading] = useState(false);

  useEffect(() => {
    setLoadingList(true);
    api
      .get("/islamic/quran/surahs")
      .then(res => setSurahs(res.data?.data || []))
      .catch(() => setError("Unable to load Surah index. Please check your connection."))
      .finally(() => setLoadingList(false));
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingSurah(true);
    setError("");
    setPlayingAyahIdx(null);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }

    api
      .get(`/islamic/quran/surah/${selectedSurah}?reciter=${encodeURIComponent(reciter)}`)
      .then(res => {
        if (!active) return;
        const editions = res.data?.data || [];
        if (Array.isArray(editions) && editions.length >= 2) {
          setSurahData({
            arabic: editions[0],
            english: editions[1],
            audio: editions[2] || null
          });
        }
      })
      .catch(() => {
        if (active) setError("Could not fetch this Surah right now. Please try again.");
      })
      .finally(() => {
        if (active) setLoadingSurah(false);
      });

    return () => {
      active = false;
    };
  }, [selectedSurah, reciter]);

  const filteredSurahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return surahs.filter(s => {
      if (revelationFilter !== "All" && s.revelationType !== revelationFilter) return false;
      if (!q) return true;
      return (
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        String(s.number) === q
      );
    });
  }, [surahs, query, revelationFilter]);

  const audioAyahs = surahData?.audio?.ayahs || [];

  const playAyahAtIndex = idx => {
    const target = audioAyahs[idx];
    if (!target?.audio || !audioRef.current) return;
    if (playingAyahIdx === idx && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }
    setPlayingAyahIdx(idx);
    audioRef.current.src = target.audio;
    audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  };

  const handleAudioEnded = () => {
    if (playingAyahIdx !== null && playingAyahIdx + 1 < audioAyahs.length) {
      playAyahAtIndex(playingAyahIdx + 1);
    } else {
      setIsPlaying(false);
      setPlayingAyahIdx(null);
    }
  };

  const loadTafsir = async ayahNum => {
    if (tafsirAyah === ayahNum) {
      setTafsirAyah(null);
      return;
    }
    setTafsirAyah(ayahNum);
    setTafsirLoading(true);
    setTafsirText("");
    try {
      const res = await api.get(`/islamic/quran/tafsir/${selectedSurah}/${ayahNum}`);
      const ed = res.data?.data;
      if (Array.isArray(ed)) {
        const sahih = ed.find(e => e.edition?.identifier === "en.sahih")?.text;
        const muyassar = ed.find(e => e.edition?.identifier === "ar.muyassar")?.text;
        setTafsirText(
          [sahih && `Clear Translation (Sahih Intl): ${sahih}`, muyassar && `Tafsir Al-Muyassar (Arabic): ${muyassar}`]
            .filter(Boolean)
            .join("\n\n")
        );
      } else {
        setTafsirText("Reflect quietly on how this verse speaks to humility, mercy, and closeness to Allah.");
      }
    } catch {
      setTafsirText("Tafsir notes unavailable right now.");
    } finally {
      setTafsirLoading(false);
    }
  };

  const isBookmarked = ayahNum =>
    (user?.bookmarks?.quran || []).some(b => b.surah === selectedSurah && b.ayah === ayahNum);

  const ayahsArabic = surahData?.arabic?.ayahs || [];
  const ayahsEnglish = surahData?.english?.ayahs || [];

  return (
    <Layout>
      <div className="page-banner">
        <div>
          <span className="eyebrow">
            <BookOpen size={13} /> THE NOBLE QUR&apos;AN
          </span>
          <h1>Al-Qur&apos;an Al-Kareem</h1>
          <p>Read Arabic Uthmani script, translation, Tafsir, and listen to renowned Qaris.</p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <select
            aria-label="Select Reciter"
            className="lux-select"
            style={{ width: 220 }}
            value={reciter}
            onChange={e => setReciter(e.target.value)}
          >
            {QURAN_RECITERS.map(r => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="gold-btn"
            disabled={!audioAyahs.length}
            onClick={() => playAyahAtIndex(playingAyahIdx ?? 0)}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            <span>{isPlaying ? "Pause Recitation" : "Play Surah"}</span>
          </button>
        </div>
      </div>

      <audio ref={audioRef} onEnded={handleAudioEnded} style={{ display: "none" }} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "310px minmax(0, 1fr)",
          gap: 16,
          alignItems: "start"
        }}
        className="quran-layout"
      >
        {/* Left Surah Index */}
        <aside className="panel-card" style={{ padding: 16 }}>
          <div style={{ position: "relative", marginBottom: 10 }}>
            <Search
              size={15}
              style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#dfb860" }}
            />
            <input
              className="lux-input"
              style={{ paddingLeft: 34, height: 39 }}
              placeholder="Search Surah (name or #)..."
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
            {["All", "Meccan", "Medinan"].map(type => (
              <button
                key={type}
                type="button"
                className={`method-pill ${revelationFilter === type ? "active" : ""}`}
                style={{ flex: 1, padding: "6px 8px", fontSize: 11 }}
                onClick={() => setRevelationFilter(type)}
              >
                {type}
              </button>
            ))}
          </div>

          <div style={{ maxHeight: "65vh", overflowY: "auto", display: "grid", gap: 5, paddingRight: 4 }}>
            {loadingList && <p style={{ fontSize: 12, color: "#8ea599" }}>Loading 114 Surahs…</p>}
            {filteredSurahs.map(s => {
              const active = s.number === selectedSurah;
              return (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => {
                    setSelectedSurah(s.number);
                    setSearchParams({ surah: String(s.number) });
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "9px 11px",
                    borderRadius: 10,
                    border: active ? "1px solid rgba(240,215,140,0.6)" : "1px solid rgba(223,184,96,0.12)",
                    background: active
                      ? "linear-gradient(95deg, rgba(223,184,96,0.22), rgba(13,44,34,0.85))"
                      : "rgba(5, 22, 16, 0.55)",
                    color: "#f4f1e6",
                    textAlign: "left",
                    cursor: "pointer"
                  }}
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      display: "grid",
                      placeItems: "center",
                      fontSize: 11,
                      fontWeight: 700,
                      border: "1px solid rgba(223,184,96,0.3)",
                      color: "#dfb860",
                      flexShrink: 0
                    }}
                  >
                    {s.number}
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>{s.englishName}</div>
                    <div style={{ fontSize: 10.5, color: "#8ea599" }}>
                      {s.englishNameTranslation} • {s.numberOfAyahs} Ayahs
                    </div>
                  </div>
                  <span className="arabic" style={{ fontSize: 18, color: "#f0d78c" }}>
                    {s.name.replace("سُورَةُ ", "")}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Surah Reader */}
        <section className="panel-card">
          {error && <div className="alert-error">{error}</div>}
          {loadingSurah ? (
            <div style={{ padding: 48, textAlign: "center", color: "#dfb860" }}>
              Loading Surah verses and audio…
            </div>
          ) : surahData ? (
            <>
              <div
                style={{
                  textAlign: "center",
                  paddingBottom: 18,
                  marginBottom: 18,
                  borderBottom: "1px solid rgba(223,184,96,0.2)"
                }}
              >
                <span className="eyebrow">
                  SURAH {surahData.arabic.number} • {surahData.arabic.revelationType?.toUpperCase()}
                </span>
                <h2 className="serif" style={{ fontSize: 28, margin: "6px 0 4px" }}>
                  {surahData.arabic.englishName} ({surahData.arabic.englishNameTranslation})
                </h2>
                <div className="arabic" style={{ fontSize: 28, color: "#f0d78c", marginTop: 8 }}>
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </div>
              </div>

              <div style={{ display: "grid", gap: 14 }}>
                {ayahsArabic.map((ayah, idx) => {
                  const en = ayahsEnglish[idx];
                  const activePlaying = playingAyahIdx === idx && isPlaying;
                  const bookmarked = isBookmarked(ayah.numberInSurah);

                  return (
                    <article
                      key={ayah.number}
                      style={{
                        padding: 16,
                        borderRadius: 12,
                        border: activePlaying
                          ? "1px solid #f0d78c"
                          : "1px solid rgba(223,184,96,0.16)",
                        background: activePlaying
                          ? "rgba(223,184,96,0.1)"
                          : "rgba(5, 22, 16, 0.52)"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#dfb860",
                            padding: "3px 9px",
                            borderRadius: 99,
                            border: "1px solid rgba(223,184,96,0.3)"
                          }}
                        >
                          {selectedSurah}:{ayah.numberInSurah}
                        </span>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            type="button"
                            className="outline-gold-btn"
                            style={{ padding: "4px 10px", fontSize: 11 }}
                            onClick={() => playAyahAtIndex(idx)}
                          >
                            {activePlaying ? <Pause size={12} /> : <Volume2 size={12} />}
                            <span>{activePlaying ? "Pause" : "Listen"}</span>
                          </button>
                          <button
                            type="button"
                            className="outline-gold-btn"
                            style={{ padding: "4px 10px", fontSize: 11 }}
                            onClick={() => loadTafsir(ayah.numberInSurah)}
                          >
                            <Sparkles size={12} />
                            <span>Tafsir</span>
                          </button>
                          <button
                            type="button"
                            className="outline-gold-btn"
                            style={{
                              padding: "4px 10px",
                              fontSize: 11,
                              background: bookmarked ? "rgba(223,184,96,0.22)" : undefined
                            }}
                            onClick={() =>
                              toggleQuranBookmark({
                                surah: selectedSurah,
                                ayah: ayah.numberInSurah,
                                surahName: surahData.arabic.englishName,
                                text: en?.text || ""
                              })
                            }
                          >
                            <Bookmark size={12} fill={bookmarked ? "#dfb860" : "none"} />
                          </button>
                        </div>
                      </div>

                      <div
                        className="arabic"
                        style={{ fontSize: 27, lineHeight: 1.95, color: "#fbf7e9", textAlign: "right" }}
                      >
                        {ayah.text}
                      </div>

                      <p style={{ margin: "10px 0 0", fontSize: 14, lineHeight: 1.65, color: "#cfdbd3" }}>
                        {en?.text}
                      </p>

                      {tafsirAyah === ayah.numberInSurah && (
                        <div className="alert-info" style={{ whiteSpace: "pre-line", marginTop: 12 }}>
                          {tafsirLoading ? "Loading Tafsir notes…" : tafsirText}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          ) : null}
        </section>
      </div>
    </Layout>
  );
}
