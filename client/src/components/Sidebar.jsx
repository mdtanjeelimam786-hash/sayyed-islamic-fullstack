import { NavLink } from "react-router-dom";
import { Home, BookOpen, Clock3, Compass, ScrollText, CircleDot, CalendarDays, Calculator, Library, Users, Settings, LogOut, MoonStar } from "lucide-react";
import { useAuth } from "../context/AuthContext";
const links = [
  ["Overview","/",Home],["Al-Qur'an","/quran",BookOpen],["Prayer Times","/prayer-times",Clock3],["Qibla Direction","/qibla",Compass],
  ["Hadith","/hadith",ScrollText],["Tasbeeh","/tasbeeh",CircleDot],["Islamic Calendar","/calendar",CalendarDays],
  ["Zakat Calculator","/zakat",Calculator],["Islamic Library","/library",Library],["Mosque & Community","/community",Users],["Settings","/settings",Settings]
];
export default function Sidebar() {
  const { logout } = useAuth();
  return <aside className="sidebar"><div className="brand"><div className="brand-mark"><MoonStar size={25}/></div><div><b>SAYYED</b><span>ISLAMIC</span></div></div><div className="side-label">YOUR SPACE</div><nav>{links.map(([label,to,Icon])=><NavLink key={to} to={to} end={to==="/"} className={({isActive})=>`nav-link ${isActive?"active":""}`}><Icon size={18}/><span>{label}</span></NavLink>)}</nav><div className="side-bottom"><div className="quote">“Indeed, in the remembrance of Allah do hearts find rest.”<small>— Qur'an 13:28</small></div><button className="nav-link logout" onClick={logout}><LogOut size={18}/> Sign out</button></div></aside>;
}
