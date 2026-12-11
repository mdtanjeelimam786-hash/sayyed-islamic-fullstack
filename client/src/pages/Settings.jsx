import { useState } from "react";
import { Bookmark, CheckCircle2, Lock, Settings as SettingsIcon, User } from "lucide-react";
import Layout from "../components/Layout";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { CALCULATION_METHODS, QURAN_RECITERS, WORLD_CITIES } from "../data/islamicData";

export default function Settings() {
  const { user, updateUser } = useAuth();
  const prefs = user?.preferences || {};

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [city, setCity] = useState(prefs.city || "Makkah, Saudi Arabia");
  const [calculationMethod, setCalculationMethod] = useState(prefs.calculationMethod || 4);
  const [reciter, setReciter] = useState(prefs.reciter || "ar.alafasy");
  const [prayerNotifications, setPrayerNotifications] = useState(prefs.prayerNotifications ?? true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const handleSaveProfile = async e => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setErr("");
    try {
      const cityObj = WORLD_CITIES.find(c => c.name === city);
      await updateUser({
        name,
        email,
        avatar,
        preferences: {
          city,
          latitude: cityObj?.lat ?? prefs.latitude,
          longitude: cityObj?.lon ?? prefs.longitude,
          calculationMethod: Number(calculationMethod),
          reciter,
          prayerNotifications
        }
      });
      setMsg("Profile and spiritual preferences saved cleanly.");
    } catch (error) {
      setErr(error.response?.data?.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async e => {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      await api.post("/users/me/password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setMsg("Password updated successfully.");
    } catch (error) {
      setErr(error.response?.data?.message || "Could not update password.");
    }
  };

  return (
    <Layout>
      <div className="page-banner">
        <div>
          <span className="eyebrow">
            <SettingsIcon size={13} /> PERSONAL ACCOUNT
          </span>
          <h1>Profile &amp; Settings</h1>
          <p>Manage your identity, prayer location preferences, audio reciter, and saved bookmarks.</p>
        </div>
      </div>

      <div className="grid-2">
        <section className="panel-card">
          <div className="card-header">
            <div className="card-title-group">
              <User size={18} style={{ color: "#dfb860" }} />
              <h3 className="card-title">Member Profile &amp; Preferences</h3>
            </div>
            <span className="eyebrow">{user?.provider?.toUpperCase()}</span>
          </div>

          <form onSubmit={handleSaveProfile}>
            <label className="field-label" htmlFor="set-name">Full Name</label>
            <input id="set-name" className="lux-input" value={name} onChange={e => setName(e.target.value)} />

            <label className="field-label" htmlFor="set-email">Email Address</label>
            <input id="set-email" type="email" className="lux-input" value={email} onChange={e => setEmail(e.target.value)} />

            <label className="field-label" htmlFor="set-avatar">Avatar Image URL (Optional)</label>
            <input id="set-avatar" className="lux-input" placeholder="https://…" value={avatar} onChange={e => setAvatar(e.target.value)} />

            <label className="field-label" htmlFor="set-city">Default Prayer City</label>
            <select id="set-city" className="lux-select" value={city} onChange={e => setCity(e.target.value)}>
              <option value={city}>{city}</option>
              {WORLD_CITIES.map(c => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>

            <label className="field-label" htmlFor="set-method">Prayer Calculation Method</label>
            <select
              id="set-method"
              className="lux-select"
              value={calculationMethod}
              onChange={e => setCalculationMethod(e.target.value)}
            >
              {CALCULATION_METHODS.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>

            <label className="field-label" htmlFor="set-reciter">Preferred Qur&apos;an Reciter</label>
            <select id="set-reciter" className="lux-select" value={reciter} onChange={e => setReciter(e.target.value)}>
              {QURAN_RECITERS.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>

            <label className="terms-check" style={{ marginTop: 16 }}>
              <input
                type="checkbox"
                checked={prayerNotifications}
                onChange={e => setPrayerNotifications(e.target.checked)}
              />
              <span>Enable daily Salah &amp; Jummah reminder notifications</span>
            </label>

            {msg && (
              <div className="alert-success" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <CheckCircle2 size={15} /> {msg}
              </div>
            )}
            {err && <div className="alert-error">{err}</div>}

            <button type="submit" className="gold-btn" style={{ marginTop: 18 }} disabled={saving}>
              {saving ? "Saving…" : "Save Preferences"}
            </button>
          </form>
        </section>

        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <section className="panel-card">
            <div className="card-header">
              <div className="card-title-group">
                <Lock size={18} style={{ color: "#dfb860" }} />
                <h3 className="card-title">Security &amp; Password</h3>
              </div>
            </div>
            <form onSubmit={handlePasswordChange}>
              <label className="field-label" htmlFor="cur-pw">Current Password (if already set)</label>
              <input
                id="cur-pw"
                type="password"
                className="lux-input"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
              />
              <label className="field-label" htmlFor="new-pw">New Password (min. 8 characters)</label>
              <input
                id="new-pw"
                type="password"
                className="lux-input"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
              />
              <button type="submit" className="outline-gold-btn" style={{ marginTop: 14 }}>
                Update Password
              </button>
            </form>
          </section>

          <section className="panel-card">
            <div className="card-header">
              <div className="card-title-group">
                <Bookmark size={18} style={{ color: "#dfb860" }} />
                <h3 className="card-title">Saved Qur&apos;an &amp; Hadith Bookmarks</h3>
              </div>
            </div>
            <p style={{ margin: "0 0 10px", fontSize: 12.5, color: "#9eb3a7" }}>
              Qur&apos;an Verses Saved: <strong style={{ color: "#f0d78c" }}>{user?.bookmarks?.quran?.length || 0}</strong>{" "}
              • Hadiths Saved: <strong style={{ color: "#f0d78c" }}>{user?.bookmarks?.hadith?.length || 0}</strong>
            </p>
            <div style={{ display: "grid", gap: 8, maxHeight: 200, overflowY: "auto" }}>
              {(user?.bookmarks?.quran || []).map(b => (
                <div
                  key={`${b.surah}:${b.ayah}`}
                  style={{ padding: 10, borderRadius: 9, background: "rgba(5,22,16,0.55)", border: "1px solid rgba(223,184,96,0.16)", fontSize: 12 }}
                >
                  <strong style={{ color: "#dfb860" }}>{b.surahName} ({b.surah}:{b.ayah})</strong>
                  <div style={{ color: "#cfe0d6", marginTop: 3 }}>{b.text}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
}
