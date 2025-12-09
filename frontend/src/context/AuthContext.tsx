// src/context/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import api, { attachToken, setupInterceptors } from "../services/api";

type AuthContextType = {
  isAuthenticated: boolean;
  token: string | null;
  userRole: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshAccessToken: () => Promise<string | null>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_URL = "http://localhost:8000/token/";
const REFRESH_URL = "http://localhost:8000/token/refresh/";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("access") || null);
  const [refresh, setRefresh] = useState<string | null>(() => localStorage.getItem("refresh") || null);
  const [userRole, setUserRole] = useState<string | null>(() => localStorage.getItem("role") || null);

  const isAuthenticated = Boolean(token);

  // Keep axios synced
  useEffect(() => {
    attachToken(token);
  }, [token]);

  useEffect(() => {
    setupInterceptors(async () => {
      return await refreshAccessToken();
    });
  }, []);

  // persist tokens + role
  useEffect(() => {
    if (token) localStorage.setItem("access", token);
    else localStorage.removeItem("access");
    if (refresh) localStorage.setItem("refresh", refresh);
    else localStorage.removeItem("refresh");
    if (userRole) localStorage.setItem("role", userRole);
    else localStorage.removeItem("role");
  }, [token, refresh, userRole]);

  const decodeRole = (accessToken: string): string | null => {
    try {
      const payload = JSON.parse(atob(accessToken.split(".")[1]));
      return payload.role || null; // Django SimpleJWT must include role claim
    } catch {
      return null;
    }
  };

  const login = async (username: string, password: string) => {
    const res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Login failed: ${res.status} ${errText}`);
    }

    const data = await res.json();
    const role = decodeRole(data.access);
    setToken(data.access);
    setRefresh(data.refresh ?? null);
    setUserRole(role);
  };

  const logout = () => {
    setToken(null);
    setRefresh(null);
    setUserRole(null);
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("role");
  };

  const refreshAccessToken = async (): Promise<string | null> => {
    if (!refresh) return null;
    try {
      const res = await fetch(REFRESH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });
      if (!res.ok) {
        logout();
        return null;
      }
      const data = await res.json();
      const role = decodeRole(data.access);
      setToken(data.access);
      if (role) setUserRole(role);
      return data.access;
    } catch {
      logout();
      return null;
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, token, userRole, login, logout, refreshAccessToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
};
