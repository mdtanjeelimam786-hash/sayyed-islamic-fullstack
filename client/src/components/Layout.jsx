import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  Calendar,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sparkles,
  CheckCheck
} from "lucide-react";
import Sidebar from "./Sidebar";
import { useAuth } from "../context/AuthContext";
import api from "../api";
import { getGregorianDateString, getHijriDateFallback } from "../utils/islamicMath";

const INITIAL_NOTIFICATIONS = [
  {
    id: "n1",
    title: "Prayer Reminder Active",
    body: "Stay mindful of your next obligatory Salah and earn barakah in your day.",
    time: "Today",
    unread: true
  },
  {
    id: "n2",
    title: "Daily Qur'an & Dhikr",
    body: "Read at least a few verses of Al-Qur'an and complete your daily Tasbeeh goal.",
    time: "Spiritual Goal",
    unread: true
  }
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hijriLabel, setHijriLabel] = useState(() => getHijriDateFallback(new Date()));
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const actionsRef = useRef(null);

  const gregorianLabel = getGregorianDateString(new Date());
  const unreadCount = notifications.filter(n => n.unread).length;

  useEffect(() => {
    let active = true;
    api
      .get("/islamic/hijri")
      .then(res => {
        const h = res.data?.data?.hijri;
        if (active && h?.day && h?.month?.en && h?.year) {
          setHijriLabel(`${h.day} ${h.month.en} ${h.year} AH`);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onDocClick = e => {
      if (actionsRef.current && !actionsRef.current.contains(e.target)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  return (
    <div className="app-shell">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>

            <div>
              <h1 className="topbar-greeting-title">
                Assalamu Alaikum <span aria-hidden="true">🤲</span>
              </h1>
              <p className="topbar-greeting-sub">
                May Allah fill your life with peace and barakah.
              </p>
            </div>
          </div>

          <div className="topbar-dates">
            <div className="date-row">
              <Calendar />
              <span>{gregorianLabel}</span>
            </div>
            <div className="date-row">
              <Moon />
              <span>{hijriLabel}</span>
            </div>
          </div>

          <div className="topbar-right" ref={actionsRef}>
            <button
              type="button"
              className="notif-btn"
              aria-label="Notifications"
              onClick={() => {
                setNotifOpen(v => !v);
                setProfileOpen(false);
              }}
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
            </button>

            <button
              type="button"
              className="profile-pill"
              onClick={() => {
                setProfileOpen(v => !v);
                setNotifOpen(false);
              }}
            >
              <span className="avatar-circle">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name || "Member"} />
                ) : (
                  (user?.name?.[0] || "S").toUpperCase()
                )}
                <span className="online-dot" />
              </span>
              <span className="profile-name">{user?.name || "Member"}</span>
              <ChevronDown size={15} style={{ color: "#d7b66a" }} />
            </button>

            {notifOpen && (
              <div className="popover-menu" role="dialog" aria-label="Notifications">
                <div className="popover-head">
                  <span>Notifications</span>
                  <button type="button" className="text-link-btn" onClick={markAllRead}>
                    <CheckCheck size={13} /> Mark read
                  </button>
                </div>
                {notifications.map(item => (
                  <div
                    key={item.id}
                    className="popover-item"
                    style={{
                      opacity: item.unread ? 1 : 0.65,
                      borderLeft: item.unread ? "2px solid #dfb860" : "2px solid transparent"
                    }}
                  >
                    <Sparkles size={15} style={{ color: "#dfb860", flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <div style={{ fontWeight: 600, color: "#f6f2e4", marginBottom: 2 }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: "#9eb3a7", lineHeight: 1.4 }}>
                        {item.body}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {profileOpen && (
              <div className="popover-menu narrow" role="menu">
                <div className="popover-head">
                  <div>
                    <div style={{ color: "#f7f3e5" }}>{user?.name || "Member"}</div>
                    <div style={{ fontSize: 10.5, color: "#8ea599", fontWeight: 400 }}>
                      {user?.email || user?.phone || "SAYYED ISLAMIC Member"}
                    </div>
                  </div>
                </div>
                <Link
                  to="/settings"
                  className="popover-item"
                  onClick={() => setProfileOpen(false)}
                >
                  <Settings size={15} style={{ color: "#dfb860" }} />
                  <span>Profile &amp; Settings</span>
                </Link>
                <Link
                  to="/tasbeeh"
                  className="popover-item"
                  onClick={() => setProfileOpen(false)}
                >
                  <Sparkles size={15} style={{ color: "#dfb860" }} />
                  <span>Daily Dhikr ({user?.dhikr?.count ?? 0}/{user?.dhikr?.target ?? 100})</span>
                </Link>
                <button
                  type="button"
                  className="popover-item"
                  style={{ color: "#f3b3a7" }}
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                    navigate("/login");
                  }}
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="content-wrap">{children}</div>
      </main>
    </div>
  );
}
