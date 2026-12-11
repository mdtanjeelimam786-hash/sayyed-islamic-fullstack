import { useState } from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import { TasbeehIcon } from "../components/IslamicOrnaments";

const PRESETS = [
  { phrase: "SubhanAllah", arabic: "سُبْحَانَ اللَّهِ", meaning: "Glory be to Allah", defaultTarget: 33 },
  { phrase: "Alhamdulillah", arabic: "الْحَمْدُ لِلَّهِ", meaning: "All praise is due to Allah", defaultTarget: 33 },
  { phrase: "Allahu Akbar", arabic: "اللَّهُ أَكْبَرُ", meaning: "Allah is the Greatest", defaultTarget: 34 },
  { phrase: "Astaghfirullah", arabic: "أَسْتَغْفِرُ اللَّهَ", meaning: "I seek forgiveness from Allah", defaultTarget: 100 },
  { phrase: "La ilaha illallah", arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ", meaning: "There is no deity worthy of worship except Allah", defaultTarget: 100 },
  { phrase: "Allahumma Salli 'ala Muhammad", arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ", meaning: "Send blessings upon Prophet Muhammad ﷺ", defaultTarget: 100 }
];

export default function Tasbeeh() {
  const { user, updateDhikr } = useAuth();
  const count = user?.dhikr?.count ?? 0;
  const target = user?.dhikr?.target || 100;
  const phrase = user?.dhikr?.phrase || "SubhanAllah";
  const lifetime = user?.dhikr?.totalLifetime ?? 0;

  const [soundOn, setSoundOn] = useState(true);
  const [customPhrase, setCustomPhrase] = useState("");
  const [customTarget, setCustomTarget] = useState(target);

  const activePreset = PRESETS.find(p => p.phrase === phrase) || {
    phrase,
    arabic: "ذِكْرُ اللَّهِ",
    meaning: "Remembrance of Allah"
  };

  const percent = Math.min(100, Math.round((count / target) * 100));
  const r = 92;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - percent / 100);

  const playClick = () => {
    if (!soundOn) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = count + 1 === target ? 880 : 420;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {}
  };

  const increment = () => {
    playClick();
    updateDhikr({ delta: 1 }).catch(() => {});
  };

  const reset = () => {
    updateDhikr({ count: 0 }).catch(() => {});
  };

  const selectPreset = p => {
    updateDhikr({ phrase: p.phrase, target: p.defaultTarget }).catch(() => {});
    setCustomTarget(p.defaultTarget);
  };

  const applyCustom = e => {
    e.preventDefault();
    updateDhikr({
      phrase: customPhrase.trim() || phrase,
      target: Math.max(1, Number(customTarget) || 100)
    }).catch(() => {});
  };

  return (
    <Layout>
      <div className="page-banner">
        <div>
          <span className="eyebrow">
            <TasbeehIcon size={13} /> DIGITAL TASBEEH
          </span>
          <h1>Daily Dhikr &amp; Tasbeeh</h1>
          <p>Tap to count remembrance; progress automatically syncs to your Dashboard ring.</p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ padding: "8px 14px", borderRadius: 10, border: "1px solid rgba(223,184,96,0.28)", fontSize: 12 }}>
            Lifetime Dhikr: <strong style={{ color: "#f0d78c" }}>{lifetime.toLocaleString()}</strong>
          </div>
          <button type="button" className="outline-gold-btn" onClick={() => setSoundOn(s => !s)}>
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span>{soundOn ? "Click Sound On" : "Muted"}</span>
          </button>
        </div>
      </div>

      <div className="grid-2">
        {/* Main Interactive Counter */}
        <section className="panel-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: 32 }}>
          <div className="arabic" style={{ fontSize: 38, color: "#f8e39e", marginBottom: 6 }}>
            {activePreset.arabic}
          </div>
          <h2 className="serif" style={{ fontSize: 24, margin: "0 0 4px" }}>
            {activePreset.phrase}
          </h2>
          <p style={{ margin: "0 0 24px", fontSize: 12.5, color: "#9eb3a7" }}>
            {activePreset.meaning}
          </p>

          <button
            type="button"
            onClick={increment}
            aria-label="Increment Tasbeeh Counter"
            style={{
              position: "relative",
              width: 220,
              height: 220,
              borderRadius: "50%",
              border: "1px solid rgba(223,184,96,0.4)",
              background: "radial-gradient(circle, #134433 0%, #061c14 75%)",
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
              boxShadow: "0 16px 40px rgba(0,0,0,0.45), 0 0 30px rgba(45,212,191,0.12)"
            }}
          >
            <svg width="212" height="212" viewBox="0 0 212 212" style={{ position: "absolute" }}>
              <circle cx="106" cy="106" r={r} stroke="rgba(255,255,255,0.09)" strokeWidth="10" fill="none" />
              <circle
                cx="106"
                cy="106"
                r={r}
                stroke="#2dd4bf"
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={c}
                strokeDashoffset={offset}
                transform="rotate(-90 106 106)"
                style={{ transition: "stroke-dashoffset 0.25s ease" }}
              />
            </svg>
            <div style={{ position: "relative", zIndex: 2 }}>
              <div className="serif" style={{ fontSize: 54, fontWeight: 700, color: "#faf6e8", lineHeight: 1 }}>
                {count}
              </div>
              <div style={{ fontSize: 13, color: "#dfb860", marginTop: 6 }}>
                of {target} ({percent}%)
              </div>
              <div style={{ fontSize: 10.5, color: "#9eb3a7", marginTop: 8 }}>TAP TO COUNT</div>
            </div>
          </button>

          <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
            <button type="button" className="gold-btn" onClick={increment}>
              Count Dhikr +1
            </button>
            <button type="button" className="outline-gold-btn" onClick={reset}>
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          </div>
        </section>

        {/* Presets & Goal Settings */}
        <section className="panel-card">
          <span className="eyebrow">CHOOSE DHIKR PHRASE</span>
          <h3 className="serif" style={{ fontSize: 22, margin: "6px 0 14px" }}>
            Sacred Remembrances
          </h3>

          <div style={{ display: "grid", gap: 9 }}>
            {PRESETS.map(p => {
              const active = p.phrase === phrase;
              return (
                <button
                  key={p.phrase}
                  type="button"
                  onClick={() => selectPreset(p)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "11px 14px",
                    borderRadius: 10,
                    border: active
                      ? "1px solid rgba(240,215,140,0.65)"
                      : "1px solid rgba(223,184,96,0.16)",
                    background: active ? "rgba(223,184,96,0.14)" : "rgba(5,22,16,0.55)",
                    color: "#f4f1e6",
                    cursor: "pointer",
                    textAlign: "left"
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{p.phrase}</div>
                    <div style={{ fontSize: 11, color: "#9eb3a7" }}>
                      {p.meaning} • Goal {p.defaultTarget}
                    </div>
                  </div>
                  <span className="arabic" style={{ fontSize: 22, color: "#f0d78c" }}>
                    {p.arabic}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={applyCustom} style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid rgba(223,184,96,0.16)" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.4fr 0.7fr auto", gap: 8, alignItems: "end" }}>
              <div>
                <label className="field-label" htmlFor="custom-dhikr">Custom Phrase</label>
                <input
                  id="custom-dhikr"
                  className="lux-input"
                  placeholder="e.g. Ya Hayyu Ya Qayyum"
                  value={customPhrase}
                  onChange={e => setCustomPhrase(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="custom-goal">Daily Goal</label>
                <input
                  id="custom-goal"
                  type="number"
                  min="1"
                  max="10000"
                  className="lux-input"
                  value={customTarget}
                  onChange={e => setCustomTarget(e.target.value)}
                />
              </div>
              <button type="submit" className="gold-btn" style={{ height: 43 }}>
                Save
              </button>
            </div>
          </form>
        </section>
      </div>
    </Layout>
  );
}
