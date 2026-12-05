"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export interface UserSession {
  id: string;
  full_name: string;
  email: string;
  theme?: string;
  default_currency?: string;
  default_country?: string;
}

interface AuthContextType {
  user: UserSession | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: UserSession) => void;
  logout: () => void;
  updateUser: (user: Partial<UserSession>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check localStorage on mount
    try {
      const storedToken = localStorage.getItem("vp_access_token");
      const storedUser = localStorage.getItem("vp_user");
      if (storedToken && storedUser) {
        const parsedUser = JSON.parse(storedUser) as UserSession;
        const normalizedUser = parsedUser.full_name?.trim().toLocaleLowerCase() === "ayush sharma"
          ? { ...parsedUser, full_name: "Ayush Verma" }
          : parsedUser;
        setToken(storedToken);
        setUser(normalizedUser);
        if (normalizedUser !== parsedUser) {
          localStorage.setItem("vp_user", JSON.stringify(normalizedUser));
        }
      } else {
        // Fallback default demo founder only if not logged out
        const defaultUser: UserSession = {
          id: "00000000-0000-0000-0000-000000000001",
          full_name: "Ayush Verma",
          email: "ayush@venturepilot.ai",
          default_currency: "INR",
          default_country: "India",
        };
        // If neither exists, set Ayush as active founder
        setUser(defaultUser);
        localStorage.setItem("vp_user", JSON.stringify(defaultUser));
      }
    } catch (e) {
      console.error("Auth hydration error", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = (newToken: string, newUser: UserSession) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("vp_access_token", newToken);
    localStorage.setItem("vp_user", JSON.stringify(newUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("vp_access_token");
    localStorage.removeItem("vp_user");
    router.push("/signin");
  };

  const updateUser = (updated: Partial<UserSession>) => {
    if (!user) return;
    const nextUser = { ...user, ...updated };
    setUser(nextUser);
    localStorage.setItem("vp_user", JSON.stringify(nextUser));
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
