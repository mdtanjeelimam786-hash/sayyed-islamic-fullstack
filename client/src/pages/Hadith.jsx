import { useMemo, useState } from "react";
import { Bookmark, ScrollText, Search } from "lucide-react";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import { HADITH_COLLECTION } from "../data/islamicData";

const TOPICS = ["All", "Sincerity", "Character", "Patience & Gratitude", "Dhikr", "Charity", "Mercy", "Bookmarked"];

export default function Hadith() {
  const { user, toggleHadithBookmark } = useAuth();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("All");

  const bookmarkedIds = useMemo(
    () => new Set((user?.bookmarks?.hadith || []).map(b => b.id)),
    [user?.bookmarks?.hadith]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HADITH_COLLECTION.filter(item => {
      if (topic === "Bookmarked" && !bookmarkedIds.has(item.id)) return false;
      if (topic !== "All" && topic !== "Bookmarked" && item.topic !== topic) return false;
      if (!q) return true;
      return (
        item.translation.toLowerCase().includes(q) ||
        item.collection.toLowerCase().includes(q) ||
        item.narrator.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q)
      );
    });
  }, [query, topic, bookmarkedIds]);

  return (
    <Layout>
      <div className="page-banner">
        <div>
          <span className="eyebrow">
            <ScrollText size={13} /> PROPHETIC WISDOM
          </span>
          <h1>Hadith Collection</h1>
          <p>Authentic traditions of Prophet Muhammad ﷺ from Sahih al-Bukhari, Sahih Muslim, and major collections.</p>
        </div>

        <div style={{ position: "relative", width: "min(100%, 320px)" }}>
          <Search
            size={15}
            style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#dfb860" }}
          />
          <input
            className="lux-input"
            style={{ paddingLeft: 36 }}
            placeholder="Search Hadith, narrator, or book…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {TOPICS.map(t => (
          <button
            key={t}
            type="button"
            className={`outline-gold-btn ${topic === t ? "active" : ""}`}
            style={
              topic === t
                ? { background: "linear-gradient(135deg, #edd082, #c2953d)", color: "#0b2117", borderColor: "#f4dc95" }
                : undefined
            }
            onClick={() => setTopic(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid-2">
        {filtered.map(item => {
          const saved = bookmarkedIds.has(item.id);
          return (
            <article key={item.id} className="panel-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="eyebrow">
                  {item.collection} • {item.bookNumber}
                </span>
                <button
                  type="button"
                  className="outline-gold-btn"
                  style={{ padding: "4px 10px", fontSize: 11 }}
                  onClick={() =>
                    toggleHadithBookmark({
                      id: item.id,
                      collection: item.collection,
                      reference: item.bookNumber
                    })
                  }
                >
                  <Bookmark size={12} fill={saved ? "#dfb860" : "none"} />
                  <span>{saved ? "Saved" : "Save"}</span>
                </button>
              </div>

              <div className="arabic" style={{ fontSize: 23, lineHeight: 1.85, color: "#f6e09a" }}>
                {item.arabic}
              </div>

              <p className="serif" style={{ margin: 0, fontSize: 15.5, lineHeight: 1.6, color: "#f4f1e6" }}>
                &ldquo;{item.translation}&rdquo;
              </p>

              <div style={{ fontSize: 12, color: "#dfb860" }}>
                Narrated by {item.narrator} • <span style={{ color: "#9eb3a7" }}>{item.grade}</span>
              </div>

              <div
                style={{
                  marginTop: "auto",
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "rgba(223,184,96,0.06)",
                  border: "1px solid rgba(223,184,96,0.16)",
                  fontSize: 12,
                  lineHeight: 1.55,
                  color: "#bfd0c6"
                }}
              >
                {item.reflection}
              </div>
            </article>
          );
        })}
      </div>
    </Layout>
  );
}
