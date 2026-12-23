import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api, { ApiError } from "../utils/api";
import { authAPI, User } from "../utils/auth";

type Role = "resident" | "officer" | "admin" | null;

interface AuthContextType {
  user: User | null;
  role: Role;
  /** Any staff member (officer or admin) */
  isAdmin: boolean;
  isAuthenticated: boolean;
  loading: boolean;
  /** remember = false keeps the session in memory only (gone after a reload) */
  loginResident: (userId: number, plainPassword: string, remember?: boolean) => Promise<void>;
  loginOfficer: (officerEmail: string, password: string, remember?: boolean) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// The server uses the same limit (RESIDENT_SESSION in jwtMiddleware.js)
const RESIDENT_SESSION_MS = 5 * 60 * 1000; // 5 minutes

const SESSION_KEYS = ["token", "refreshToken", "user", "residentEndsAt"];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role>(null);
  const [loading, setLoading] = useState(true);

  const [residentEndsAt, setResidentEndsAt] = useState<number | null>(null);

  const refreshToken = useRef<string | null>(null);

  const logout = async () => {
    refreshToken.current = null;
    // The cart provider empties the cart itself when the user changes
    await AsyncStorage.multiRemove(SESSION_KEYS);
    api.removeAuth();
    setResidentEndsAt(null);
    setUser(null);
    setRole(null);
  };

  // House rule: residents are signed out five minutes after signing in, even if
  // they are still using the app. Reloading or reopening it changes nothing, and
  // the server enforces the same limit. Staff stay signed in.
  useEffect(() => {
    if (role !== "resident" || residentEndsAt === null) return;
    const timer = setTimeout(logout, residentEndsAt - Date.now());
    // Timers pause while a phone or tablet sleeps, so check again on waking
    const subscription = AppState.addEventListener("change", () => {
      if (Date.now() >= residentEndsAt) void logout();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [role, residentEndsAt]);

  // Renew the access token when the server says it has expired
  useEffect(() => {
    api.setSessionRenewer(async () => {
      const current = refreshToken.current;
      if (current) {
        try {
          const token = await authAPI.refresh(current);
          // Signed out (or someone else signed in) while waiting
          if (refreshToken.current !== current) return false;
          api.setAuthToken(token);
          if (await AsyncStorage.getItem("token")) {
            await AsyncStorage.setItem("token", token);
          }
          return true;
        } catch (err) {
          // Offline or a server error: keep the session and try again later
          if (!(err instanceof ApiError) || err.status !== 403) return false;
          if (refreshToken.current !== current) return false;
        }
      }
      await logout();
      return false;
    });
    return () => api.setSessionRenewer(null);
  }, []);

  useEffect(() => {
    const loadAuth = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("user");
        const storedToken = await AsyncStorage.getItem("token");

        if (storedUser && storedToken) {
          const parsed = JSON.parse(storedUser);
          if (parsed.userRole === "resident") {
            const endsAt = Number(await AsyncStorage.getItem("residentEndsAt"));
            if (Date.now() >= endsAt) {
              await logout();
              return;
            }
            setResidentEndsAt(endsAt);
          }
          refreshToken.current = await AsyncStorage.getItem("refreshToken");
          setUser(parsed);
          setRole(parsed.userRole); // assumes user has userRole
          api.setAuthToken(storedToken);
        }
      } catch (err) {
        console.error("⚠️ Failed to load session:", err);
      } finally {
        setLoading(false);
      }
    };
    loadAuth();
  }, []);

  // Save (or deliberately don't save) the session, then activate it
  const startSession = async (
    res: { accessToken?: string; refreshToken?: string; user: User },
    remember: boolean
  ) => {
    const isResident = res.user.userRole === "resident";
    if (!res.accessToken || (!isResident && !res.refreshToken))
      throw new Error("Invalid login response");
    const endsAt = isResident ? Date.now() + RESIDENT_SESSION_MS : null;

    await AsyncStorage.multiRemove(SESSION_KEYS);
    if (remember) {
      await AsyncStorage.setItem("token", res.accessToken);
      if (res.refreshToken) await AsyncStorage.setItem("refreshToken", res.refreshToken);
      if (endsAt) await AsyncStorage.setItem("residentEndsAt", String(endsAt));
      await AsyncStorage.setItem("user", JSON.stringify(res.user));
    }

    refreshToken.current = res.refreshToken ?? null;
    api.setAuthToken(res.accessToken);
    setUser(res.user);
    setRole(res.user.userRole);
    setResidentEndsAt(endsAt);
  };

  const loginResident = async (userId: number, password: string, remember = true) => {
    const res = await authAPI.loginResident({ userId, password });
    await startSession(res, remember);
  };

  const loginOfficer = async (officerEmail: string, password: string, remember = true) => {
    const res = await authAPI.loginOfficer({ officerEmail, password });
    await startSession(res, remember);
  };

  const isAdmin = role === "officer" || role === "admin";
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin,
        isAuthenticated,
        loading,
        loginResident,
        loginOfficer,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
