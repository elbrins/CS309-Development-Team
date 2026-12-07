import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "../api";

const AuthContext = createContext(null);
const USER_KEY = "library_user";

function readSavedUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(readSavedUser);
  const [ready, setReady] = useState(false);

  const saveUser = (u) => {
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
    else localStorage.removeItem(USER_KEY);
    setUserState(u);
  };

  // On page load: if we have a token, ask the server who we are (and drop it if it expired).
  useEffect(() => {
    (async () => {
      if (getToken()) {
        try {
          const { user: u } = await api("/auth/me");
          saveUser(u);
        } catch (err) {
          if (err.status === 401) {
            setToken(null);
            saveUser(null);
          }
        }
      }
      setReady(true);
    })();
  }, []);

  const login = async (email, password) => {
    const { token, user: u } = await api("/auth/login", { method: "POST", body: { email, password } });
    setToken(token);
    saveUser(u);
    return u;
  };

  const register = (data) => api("/auth/register", { method: "POST", body: data });

  const logout = () => {
    setToken(null);
    saveUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, ready, role: user?.role || null, isAuthenticated: Boolean(user), login, register, logout, saveUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside an AuthProvider");
  return ctx;
}
