import { useEffect, useState } from "react";
import { Building2, Clock3, HeartHandshake, LocateFixed, MapPin, Plus } from "lucide-react";
import Layout from "../components/Layout";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const INITIAL_COMMUNITY_DUAS = [
  { id: "d1", author: "Amina S.", text: "Please remember my parents in your du'a for health, barakah, and peace.", time: "Today" },
  { id: "d2", author: "Yusuf K.", text: "Community Surah Al-Kahf circle this Friday after Asr prayer — all are welcome.", time: "This Friday" }
];

export default function Community() {
  const { user } = useAuth();
  const prefs = user?.preferences || {};

  const [nearby, setNearby] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [duas, setDuas] = useState(INITIAL_COMMUNITY_DUAS);
  const [duaInput, setDuaInput] = useState("");

  const loadMosques = (lat, lon) => {
    setLoading(true);
    api
      .get(`/islamic/mosques?latitude=${lat}&longitude=${lon}`)
      .then(res => {
        setNearby(res.data?.nearby || []);
        setFeatured(res.data?.featured || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMosques(prefs.latitude || 21.4225, prefs.longitude || 39.8262);
  }, [prefs.latitude, prefs.longitude]);

  const detectNearby = () => {
    if (!navigator.geolocation) return setStatus("Geolocation unavailable in this browser.");
    navigator.geolocation.getCurrentPosition(
      pos => {
        setStatus("Searching mosques within 8 km of your live location…");
        loadMosques(pos.coords.latitude, pos.coords.longitude);
      },
      () => setStatus("Location access denied. Showing featured global masajid.")
    );
  };

  const addDuaPost = e => {
    e.preventDefault();
    if (!duaInput.trim()) return;
    setDuas(prev => [
      { id: String(Date.now()), author: user?.name || "Member", text: duaInput.trim(), time: "Just now" },
      ...prev
    ]);
    setDuaInput("");
  };

  return (
    <Layout>
      <div className="page-banner">
        <div>
          <span className="eyebrow">
            <Building2 size={13} /> UMMAH &amp; MASAJID
          </span>
          <h1>Mosque &amp; Community</h1>
          <p>Discover nearby mosques, Jummah prayer schedules, and share heartfelt community du&apos;as.</p>
        </div>

        <button type="button" className="gold-btn" onClick={detectNearby}>
          <LocateFixed size={15} />
          <span>Find Nearby Mosques</span>
        </button>
      </div>

      {status && <div className="alert-info" style={{ marginBottom: 16 }}>{status}</div>}

      <div className="grid-2" style={{ gridTemplateColumns: "1.25fr 0.85fr" }}>
        <section className="panel-card">
          <div className="card-header">
            <div className="card-title-group">
              <MapPin size={18} style={{ color: "#dfb860" }} />
              <h3 className="card-title">
                {nearby.length > 0 ? "Nearby Mosques (OpenStreetMap)" : "Featured Historic & Grand Mosques"}
              </h3>
            </div>
            {loading && <span style={{ fontSize: 12, color: "#dfb860" }}>Loading…</span>}
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            {(nearby.length > 0 ? nearby : featured).map(m => (
              <div
                key={m.id}
                style={{
                  padding: 15,
                  borderRadius: 12,
                  border: "1px solid rgba(223,184,96,0.22)",
                  background: "rgba(5,22,16,0.58)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10
                }}
              >
                <div>
                  <h4 className="serif" style={{ margin: "0 0 4px", fontSize: 18, color: "#faf6e8" }}>
                    {m.name}
                  </h4>
                  <div style={{ fontSize: 12, color: "#9eb3a7", marginBottom: 8 }}>
                    {m.city} {m.distanceKm !== null ? `• ${m.distanceKm} km away` : ""}
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {(m.facilities || []).map(f => (
                      <span
                        key={f}
                        style={{
                          fontSize: 10.5,
                          padding: "2px 8px",
                          borderRadius: 99,
                          border: "1px solid rgba(223,184,96,0.25)",
                          color: "#e6d294"
                        }}
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "#dfb860" }}>
                    <Clock3 size={13} /> Jummah: {m.jummah}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel-card">
          <div className="card-header">
            <div className="card-title-group">
              <HeartHandshake size={18} style={{ color: "#dfb860" }} />
              <h3 className="card-title">Community Du&apos;a &amp; Gatherings</h3>
            </div>
          </div>

          <form onSubmit={addDuaPost} style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <input
              className="lux-input"
              placeholder="Share a du'a request or gathering note…"
              value={duaInput}
              onChange={e => setDuaInput(e.target.value)}
            />
            <button type="submit" className="gold-btn" style={{ padding: "0 14px" }}>
              <Plus size={16} />
            </button>
          </form>

          <div style={{ display: "grid", gap: 10 }}>
            {duas.map(d => (
              <div
                key={d.id}
                style={{
                  padding: 13,
                  borderRadius: 11,
                  border: "1px solid rgba(223,184,96,0.18)",
                  background: "rgba(5,22,16,0.55)"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <strong style={{ fontSize: 12.5, color: "#f0d78c" }}>{d.author}</strong>
                  <span style={{ fontSize: 11, color: "#8ea599" }}>{d.time}</span>
                </div>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: "#dbe5dd" }}>{d.text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}
