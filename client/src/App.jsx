import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Quran from "./pages/Quran";
import PrayerTimes from "./pages/PrayerTimes";
import Qibla from "./pages/Qibla";
import Hadith from "./pages/Hadith";
import Tasbeeh from "./pages/Tasbeeh";
import Calendar from "./pages/Calendar";
import Zakat from "./pages/Zakat";
import Library from "./pages/Library";
import Community from "./pages/Community";
import Settings from "./pages/Settings";

function Guard({ children }) {
  const { user, ready } = useAuth();
  if (!ready && localStorage.getItem("sayyed_token")) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", color: "#dfb860" }}>
        Loading SAYYED ISLAMIC…
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login initialMode="login" />} />
      <Route path="/register" element={<Login initialMode="register" />} />
      <Route path="/" element={<Guard><Dashboard /></Guard>} />
      <Route path="/quran" element={<Guard><Quran /></Guard>} />
      <Route path="/prayer-times" element={<Guard><PrayerTimes /></Guard>} />
      <Route path="/qibla" element={<Guard><Qibla /></Guard>} />
      <Route path="/hadith" element={<Guard><Hadith /></Guard>} />
      <Route path="/tasbeeh" element={<Guard><Tasbeeh /></Guard>} />
      <Route path="/calendar" element={<Guard><Calendar /></Guard>} />
      <Route path="/zakat" element={<Guard><Zakat /></Guard>} />
      <Route path="/library" element={<Guard><Library /></Guard>} />
      <Route path="/community" element={<Guard><Community /></Guard>} />
      <Route path="/settings" element={<Guard><Settings /></Guard>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
