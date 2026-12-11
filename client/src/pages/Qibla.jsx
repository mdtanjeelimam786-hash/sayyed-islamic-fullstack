import { useEffect, useMemo, useState } from "react";
import { Compass, LocateFixed, MapPin, Navigation } from "lucide-react";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import { WORLD_CITIES } from "../data/islamicData";
import { QiblaCompassSVG } from "../components/IslamicOrnaments";
import {
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  getCardinalDirection
} from "../utils/islamicMath";

function projectPoint(lat, lon, width = 620, height = 310) {
  const x = ((lon + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return { x, y };
}

export default function Qibla() {
  const { user, updateUser } = useAuth();
  const prefs = user?.preferences || {};

  const [location, setLocation] = useState({
    city: prefs.city || "New Delhi, India",
    lat: prefs.latitude || 28.6139,
    lon: prefs.longitude || 77.209
  });
  const [heading, setHeading] = useState(0);
  const [liveSensor, setLiveSensor] = useState(false);
  const [msg, setMsg] = useState("");

  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(location.lat, location.lon),
    [location.lat, location.lon]
  );
  const distanceKm = useMemo(
    () => calculateDistanceToKaabaKm(location.lat, location.lon),
    [location.lat, location.lon]
  );
  const cardinal = getCardinalDirection(qiblaBearing);

  useEffect(() => {
    if (!liveSensor) return;
    const handleOrientation = e => {
      const compass = e.webkitCompassHeading ?? (typeof e.alpha === "number" ? 360 - e.alpha : 0);
      setHeading(compass);
    };
    window.addEventListener("deviceorientation", handleOrientation, true);
    return () => window.removeEventListener("deviceorientation", handleOrientation, true);
  }, [liveSensor]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      return setMsg("Geolocation is unavailable in this browser.");
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setLocation({ city: "Your Current GPS Location", lat, lon });
        updateUser({ preferences: { city: "GPS Location", latitude: lat, longitude: lon } }).catch(() => {});
        setMsg("Qibla bearing updated using your live coordinates.");
      },
      () => setMsg("Unable to access GPS location; select any city from the list.")
    );
  };

  const userPt = projectPoint(location.lat, location.lon);
  const kaabaPt = projectPoint(21.4225, 39.8262);
  const midX = (userPt.x + kaabaPt.x) / 2;
  const midY = Math.min(userPt.y, kaabaPt.y) - 34;

  const adjustedAngle = (qiblaBearing - heading + 360) % 360;

  return (
    <Layout>
      <div className="page-banner">
        <div>
          <span className="eyebrow">
            <Compass size={13} /> SACRED DIRECTION
          </span>
          <h1>Qibla Direction &amp; Map</h1>
          <p>Precision great-circle bearing toward Masjid al-Haram in Makkah.</p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button type="button" className="outline-gold-btn" onClick={detectLocation}>
            <LocateFixed size={15} />
            <span>Detect My GPS</span>
          </button>
          <button
            type="button"
            className="gold-btn"
            onClick={() => setLiveSensor(s => !s)}
          >
            <Navigation size={15} />
            <span>{liveSensor ? "Device Sensor Active" : "Enable Device Compass"}</span>
          </button>
        </div>
      </div>

      <div className="grid-2">
        <section className="panel-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <QiblaCompassSVG angle={adjustedAngle} size={235} />

          <div className="serif" style={{ fontSize: 32, color: "#f6e09a", marginTop: 14 }}>
            {qiblaBearing}&deg; {cardinal}
          </div>
          <p style={{ margin: "4px 0 14px", fontSize: 13, color: "#b6c7bd" }}>
            From <strong>{location.city}</strong> ({location.lat.toFixed(3)}&deg;, {location.lon.toFixed(3)}&deg;)
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              width: "100%",
              marginTop: 6
            }}
          >
            <div style={{ padding: 12, borderRadius: 10, border: "1px solid rgba(223,184,96,0.22)", background: "rgba(5,22,16,0.65)" }}>
              <div style={{ fontSize: 10.5, color: "#8ea599" }}>DISTANCE TO MAKKAH</div>
              <div style={{ fontSize: 19, fontWeight: 700, color: "#f4f1e6", marginTop: 3 }}>
                {distanceKm.toLocaleString()} km
              </div>
            </div>
            <div style={{ padding: 12, borderRadius: 10, border: "1px solid rgba(223,184,96,0.22)", background: "rgba(5,22,16,0.65)" }}>
              <div style={{ fontSize: 10.5, color: "#8ea599" }}>KAABA COORDINATES</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#f0d78c", marginTop: 5 }}>
                21.4225&deg; N, 39.8262&deg; E
              </div>
            </div>
          </div>

          {msg && <div className="alert-info" style={{ width: "100%" }}>{msg}</div>}
        </section>

        <section className="panel-card">
          <div className="card-header">
            <div className="card-title-group">
              <MapPin size={18} style={{ color: "#dfb860" }} />
              <h3 className="card-title">Geodesic Qibla Map</h3>
            </div>
            <span style={{ fontSize: 11.5, color: "#dfb860" }}>Great-Circle Vector</span>
          </div>

          <div
            style={{
              borderRadius: 12,
              overflow: "hidden",
              border: "1px solid rgba(223,184,96,0.25)",
              background: "radial-gradient(circle at 60% 45%, #113a2c, #041510)"
            }}
          >
            <svg viewBox="0 0 620 310" width="100%" aria-label="World Qibla Map">
              {/* Latitude / Longitude grid */}
              {Array.from({ length: 11 }, (_, i) => (
                <line
                  key={`lat-${i}`}
                  x1="0"
                  y1={(i + 1) * 26}
                  x2="620"
                  y2={(i + 1) * 26}
                  stroke="rgba(223,184,96,0.12)"
                  strokeDasharray="3 4"
                />
              ))}
              {Array.from({ length: 11 }, (_, i) => (
                <line
                  key={`lon-${i}`}
                  x1={(i + 1) * 52}
                  y1="0"
                  x2={(i + 1) * 52}
                  y2="310"
                  stroke="rgba(223,184,96,0.12)"
                  strokeDasharray="3 4"
                />
              ))}

              {/* Geodesic Arc */}
              <path
                d={`M ${userPt.x} ${userPt.y} Q ${midX} ${midY} ${kaabaPt.x} ${kaabaPt.y}`}
                fill="none"
                stroke="#f0d78c"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />

              {/* User Pin */}
              <circle cx={userPt.x} cy={userPt.y} r="7" fill="#2dd4bf" stroke="#041812" strokeWidth="2" />
              <text x={userPt.x} y={userPt.y - 12} textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="600">
                You ({qiblaBearing}&deg;)
              </text>

              {/* Kaaba Pin */}
              <circle cx={kaabaPt.x} cy={kaabaPt.y} r="13" fill="rgba(223,184,96,0.22)" />
              <rect x={kaabaPt.x - 7} y={kaabaPt.y - 7} width="14" height="14" rx="2" fill="#141414" stroke="#f0d78c" strokeWidth="2" />
              <text x={kaabaPt.x} y={kaabaPt.y + 22} textAnchor="middle" fill="#f7e29c" fontSize="11" fontWeight="700">
                Makkah (Kaaba)
              </text>
            </svg>
          </div>

          <label className="field-label" htmlFor="qibla-city-picker">
            Test Bearing From Another City
          </label>
          <select
            id="qibla-city-picker"
            className="lux-select"
            value={location.city}
            onChange={e => {
              const found = WORLD_CITIES.find(c => c.name === e.target.value);
              if (found) setLocation({ city: found.name, lat: found.lat, lon: found.lon });
            }}
          >
            <option value={location.city}>{location.city}</option>
            {WORLD_CITIES.map(c => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </section>
      </div>
    </Layout>
  );
}
