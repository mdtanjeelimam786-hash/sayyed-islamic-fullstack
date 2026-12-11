import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Library as LibraryIcon, Search, X } from "lucide-react";
import Layout from "../components/Layout";
import { LIBRARY_RESOURCES } from "../data/islamicData";

const CATEGORIES = ["All", "Foundations", "Daily Duas", "Prayer & Khushu", "Seerah", "Qur'an Studies", "Friday Blessings"];

export default function Library() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [activeDoc, setActiveDoc] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LIBRARY_RESOURCES.filter(item => {
      if (category !== "All" && item.category !== category) return false;
      if (!q) return true;
      return item.title.toLowerCase().includes(q) || item.summary.toLowerCase().includes(q);
    });
  }, [category, query]);

  return (
    <Layout>
      <div className="page-banner">
        <div>
          <span className="eyebrow">
            <LibraryIcon size={13} /> SACRED LEARNING
          </span>
          <h1>Islamic Library</h1>
          <p>Structured articles, prophetic biographies, daily Adhkar guides, and spiritual reflections.</p>
        </div>

        <div style={{ position: "relative", width: "min(100%, 300px)" }}>
          <Search
            size={15}
            style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#dfb860" }}
          />
          <input
            className="lux-input"
            style={{ paddingLeft: 36 }}
            placeholder="Search library articles…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {CATEGORIES.map(c => (
          <button
            key={c}
            type="button"
            className="outline-gold-btn"
            style={
              category === c
                ? { background: "linear-gradient(135deg, #edd082, #c2953d)", color: "#0b2117", borderColor: "#f4dc95" }
                : undefined
            }
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid-3">
        {filtered.map(doc => (
          <article key={doc.id} className="panel-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="eyebrow">{doc.category}</span>
              <span style={{ fontSize: 11, color: "#8ea599" }}>{doc.readTime}</span>
            </div>
            <h3 className="serif" style={{ fontSize: 20, margin: "4px 0", color: "#faf6e8", lineHeight: 1.3 }}>
              {doc.title}
            </h3>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.65, color: "#b6c7bd", flex: 1 }}>
              {doc.summary}
            </p>
            <button
              type="button"
              className="outline-gold-btn"
              style={{ alignSelf: "flex-start", marginTop: 8 }}
              onClick={() => setActiveDoc(doc)}
            >
              <BookOpen size={14} />
              <span>Read Article</span>
              <ArrowRight size={13} />
            </button>
          </article>
        ))}
      </div>

      {activeDoc && (
        <div className="modal-backdrop" onClick={() => setActiveDoc(null)}>
          <div className="modal-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="eyebrow">
                  {activeDoc.category} • {activeDoc.readTime}
                </span>
                <h2 className="serif" style={{ margin: "4px 0 0", fontSize: 24 }}>
                  {activeDoc.title}
                </h2>
              </div>
              <button type="button" className="close-icon-btn" onClick={() => setActiveDoc(null)}>
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: 14, color: "#d6e0d7", lineHeight: 1.7, marginBottom: 18 }}>
              {activeDoc.summary}
            </p>

            <div style={{ display: "grid", gap: 14 }}>
              {activeDoc.sections.map(sec => (
                <div
                  key={sec.heading}
                  style={{
                    padding: 15,
                    borderRadius: 12,
                    border: "1px solid rgba(223,184,96,0.22)",
                    background: "rgba(6,24,18,0.65)"
                  }}
                >
                  <h4 className="serif" style={{ margin: "0 0 6px", fontSize: 18, color: "#f6e09a" }}>
                    {sec.heading}
                  </h4>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: "#cfe0d6" }}>
                    {sec.body}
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
