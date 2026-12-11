import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  BookOpen,
  Clock3,
  Compass,
  ScrollText,
  CalendarDays,
  Calculator,
  Library,
  Building2,
  Settings,
  LogOut
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  CornerFiligree,
  SayyedLogoMark,
  SidebarMosqueSilhouette,
  TasbeehIcon
} from "./IslamicOrnaments";

const NAV_ITEMS = [
  { label: "Overview", to: "/", icon: LayoutGrid, end: true },
  { label: "Al-Qur'an", to: "/quran", icon: BookOpen },
  { label: "Prayer Times", to: "/prayer-times", icon: Clock3 },
  { label: "Qibla Direction", to: "/qibla", icon: Compass },
  { label: "Hadith", to: "/hadith", icon: ScrollText },
  { label: "Tasbeeh", to: "/tasbeeh", icon: TasbeehIcon },
  { label: "Islamic Calendar", to: "/calendar", icon: CalendarDays },
  { label: "Zakat Calculator", to: "/zakat", icon: Calculator },
  { label: "Islamic Library", to: "/library", icon: Library },
  { label: "Mosque & Community", to: "/community", icon: Building2 },
  { label: "Settings", to: "/settings", icon: Settings }
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    if (onClose) onClose();
    navigate("/login");
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${mobileOpen ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`} aria-label="Main navigation">
        <CornerFiligree className="sidebar-filigree-top" />

        <div className="sidebar-brand">
          <SayyedLogoMark size={62} />
          <div className="sidebar-brand-title">SAYYED ISLAMIC</div>
          <div className="sidebar-brand-sub">Faith • Knowledge • Peace</div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <SidebarMosqueSilhouette />
          <p className="sidebar-duaa">
            May Allah accept
            <br />
            our deeds
          </p>
          <button type="button" className="nav-link logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
