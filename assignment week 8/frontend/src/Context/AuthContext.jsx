import { createContext, useMemo, useState } from "react";

export const AuthContext = createContext(null);
export const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function request(path, { token, ...options } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

export function AuthProvider({ children }) {
  // Memory only: the token disappears when the tab closes and is never written to local storage.
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  async function login(email, password) {
    const data = await request("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    setToken(data.token);
    setUser(data.user || { email });
  }
  async function register(name, email, password) {
    return request("/api/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) });
  }
  function logout() { setToken(null); setUser(null); }

  const value = useMemo(() => ({ token, user, login, register, logout, isAuthenticated: Boolean(token) }), [token, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
