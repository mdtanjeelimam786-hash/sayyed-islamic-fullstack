import { createContext, useContext, useState } from "react";
import api from "../api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("sayyed_user")); } catch { return null; } });
  const login = data => { localStorage.setItem("sayyed_token", data.token); localStorage.setItem("sayyed_user", JSON.stringify(data.user)); setUser(data.user); };
  const logout = () => { localStorage.removeItem("sayyed_token"); localStorage.removeItem("sayyed_user"); setUser(null); };
  const updateUser = async payload => { const { data } = await api.patch("/users/me", payload); setUser(data.user); localStorage.setItem("sayyed_user", JSON.stringify(data.user)); };
  return <AuthContext.Provider value={{ user, login, logout, updateUser }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
