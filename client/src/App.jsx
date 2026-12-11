import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Section from "./pages/Section";
function Guard({ children }) { const { user } = useAuth(); return user ? children : <Navigate to="/login" replace />; }
export default function App() {
  return <Routes><Route path="/login" element={<Login/>}/><Route path="/" element={<Guard><Dashboard/></Guard>}/><Route path="/:section" element={<Guard><Section/></Guard>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>;
}
