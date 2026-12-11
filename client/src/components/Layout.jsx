import { Bell, Search, ChevronDown, Menu } from "lucide-react";
import Sidebar from "./Sidebar";
import { useAuth } from "../context/AuthContext";
export default function Layout({ children, title="Overview" }) {
  const { user } = useAuth();
  return <div className="app-shell"><Sidebar/><main className="main-area"><header className="topbar"><button className="mobile-menu"><Menu/></button><div className="crumb">SAYYED ISLAMIC <span>/</span> {title}</div><div className="top-actions"><label className="search"><Search size={16}/><input placeholder="Search your spiritual space"/></label><button className="icon-btn" aria-label="Notifications"><Bell size={18}/><i/></button><div className="profile"><div className="avatar">{user?.name?.[0] || "S"}</div><div><b>{user?.name || "Guest"}</b><small>Member</small></div><ChevronDown size={15}/></div></div></header>{children}</main></div>;
}
