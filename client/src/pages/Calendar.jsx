import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import Layout from "../components/Layout";
import api from "../api";
import { getHijriDateFallback } from "../utils/islamicMath";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Calendar() {
  const [cursor, setCursor] = useState(() => new Date());
  const [events, setEvents] = useState([]);
  const [apiDays, setApiDays] = useState([]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  useEffect(() => {
    api
      .get("/islamic/events")
      .then(res => setEvents(res.data?.events || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    api
      .get(`/islamic/calendar?year=${year}&month=${month + 1}`)
      .then(res => setApiDays(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => setApiDays([]));
  }, [year, month]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= totalDays; d += 1) {
      const dateObj = new Date(year, month, d);
      const apiMatch = apiDays[d - 1]?.date?.hijri;
      const hijriDay = apiMatch?.day || getHijriDateFallback(dateObj).split(" ")[0];
      const hijriMonth = apiMatch?.month?.en || "";
      cells.push({
        day: d,
        dateObj,
        isFriday: dateObj.getDay() === 5,
        isToday: dateObj.toDateString() === new Date().toDateString(),
        hijriDay,
        hijriMonth
      });
    }
    return cells;
  }, [year, month, apiDays]);

  const monthTitle = cursor.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <Layout>
      <div className="page-banner">
        <div>
          <span className="eyebrow">
            <CalendarDays size={13} /> HIJRI &amp; GREGORIAN CALENDAR
          </span>
          <h1>Islamic Calendar &amp; Events</h1>
          <p>Synchronized lunar Hijri dates, weekly Jummah highlights, and sacred Islamic observances.</p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            className="outline-gold-btn"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
          >
            <ChevronLeft size={16} />
          </button>
          <div className="serif" style={{ fontSize: 18, minWidth: 150, textAlign: "center", color: "#f6e09a" }}>
            {monthTitle}
          </div>
          <button
            type="button"
            className="outline-gold-btn"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: "1.25fr 0.9fr" }}>
        {/* Monthly Grid */}
        <section className="panel-card">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8, marginBottom: 8 }}>
            {WEEKDAYS.map(w => (
              <div
                key={w}
                style={{
                  textAlign: "center",
                  fontSize: 11,
                  fontWeight: 700,
                  color: w === "Fri" ? "#f0d78c" : "#8ea599",
                  padding: "4px 0"
                }}
              >
                {w}
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
            {calendarCells.map((cell, idx) =>
              !cell ? (
                <div key={`empty-${idx}`} />
              ) : (
                <div
                  key={cell.day}
                  style={{
                    minHeight: 68,
                    padding: 8,
                    borderRadius: 10,
                    border: cell.isToday
                      ? "1.5px solid #f0d78c"
                      : cell.isFriday
                      ? "1px solid rgba(223,184,96,0.34)"
                      : "1px solid rgba(223,184,96,0.14)",
                    background: cell.isToday
                      ? "linear-gradient(145deg, rgba(223,184,96,0.22), rgba(14,50,37,0.88))"
                      : cell.isFriday
                      ? "rgba(223,184,96,0.08)"
                      : "rgba(5,22,16,0.55)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontWeight: 700, fontSize: 13.5, color: "#faf7ec" }}>{cell.day}</span>
                    {cell.isFriday && (
                      <span style={{ fontSize: 9, color: "#dfb860", fontWeight: 700 }}>Jummah</span>
                    )}
                  </div>
                  <div style={{ fontSize: 10.5, color: "#a8bfb3", textAlign: "right" }}>
                    {cell.hijriDay} {cell.hijriMonth?.slice(0, 6)}
                  </div>
                </div>
              )
            )}
          </div>
        </section>

        {/* Sacred Events Timeline */}
        <section className="panel-card">
          <div className="card-header">
            <div className="card-title-group">
              <Sparkles size={17} style={{ color: "#dfb860" }} />
              <h3 className="card-title">Upcoming Islamic Observances</h3>
            </div>
          </div>

          <div style={{ display: "grid", gap: 11, maxHeight: "62vh", overflowY: "auto", paddingRight: 4 }}>
            {events.map(ev => {
              const dt = new Date(ev.date);
              return (
                <div
                  key={ev.id}
                  style={{
                    display: "flex",
                    gap: 12,
                    padding: 12,
                    borderRadius: 12,
                    border: "1px solid rgba(223,184,96,0.2)",
                    background: "rgba(5,22,16,0.6)"
                  }}
                >
                  <div className="event-date-box">
                    <strong>{dt.toLocaleDateString("en-US", { day: "numeric" })}</strong>
                    <span>{dt.toLocaleDateString("en-US", { month: "short" })}</span>
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong style={{ fontSize: 14, color: "#faf6e8" }}>{ev.title}</strong>
                      <span style={{ fontSize: 10.5, color: "#dfb860" }}>• {ev.hijri}</span>
                    </div>
                    <p style={{ margin: "4px 0 0", fontSize: 12, lineHeight: 1.5, color: "#b1c3b8" }}>
                      {ev.description}
                    </p>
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
