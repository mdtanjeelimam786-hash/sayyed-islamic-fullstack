import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("sayyed_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [ready, setReady] = useState(false);

  const persistUser = nextUser => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem("sayyed_user", JSON.stringify(nextUser));
    } else {
      localStorage.removeItem("sayyed_user");
    }
  };

  const login = data => {
    localStorage.setItem("sayyed_token", data.token);
    persistUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem("sayyed_token");
    persistUser(null);
  };

  useEffect(() => {
    const token = localStorage.getItem("sayyed_token");
    if (!token) {
      setReady(true);
      return;
    }
    api
      .get("/users/me")
      .then(res => {
        if (res.data?.user) persistUser(res.data.user);
      })
      .catch(err => {
        if (err.response?.status === 401) {
          logout();
        }
      })
      .finally(() => setReady(true));
  }, []);

  const updateUser = async payload => {
    const { data } = await api.patch("/users/me", payload);
    persistUser(data.user);
    return data.user;
  };

  const updateDhikr = async payload => {
    const { data } = await api.post("/users/me/dhikr", payload);
    persistUser(data.user);
    return data.user;
  };

  const toggleQuranBookmark = async payload => {
    const { data } = await api.post("/users/me/bookmarks/quran", payload);
    persistUser(data.user);
    return data.user;
  };

  const toggleHadithBookmark = async payload => {
    const { data } = await api.post("/users/me/bookmarks/hadith", payload);
    persistUser(data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        login,
        logout,
        updateUser,
        updateDhikr,
        toggleQuranBookmark,
        toggleHadithBookmark
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
