import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api, { ApiError } from "../utils/api";
import { authAPI, User } from "../utils/auth";
import { useIdleTimeout } from "@/hooks/useIdleTimeout";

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

const RESIDENT_AUTO_LOGOUT_MS = 5 * 60 * 1000; // 5 minutes

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role>(null);
  const [loading, setLoading] = useState(true);

  const refreshToken = useRef<string | null>(null);

  const logout = async () => {
    refreshToken.current = null;
    // The cart provider empties the cart itself when the user changes
    await AsyncStorage.multiRemove(["token", "refreshToken", "user"]);
    api.removeAuth();
    setUser(null);
    setRole(null);
  };

  // Residents share a kiosk, so they are signed out after 5 minutes. Staff
  // stay signed in.
  const { resetTimer } = useIdleTimeout({
    timeout: RESIDENT_AUTO_LOGOUT_MS,
    onIdle: () => {
      if (user && role === "resident") {
        void logout();
      }
    },
    onActive: () => {
      // no-op
    },
  });

  // Whenever auth state changes, reset inactivity timer for logged-in users.
  useEffect(() => {
    if (user) {
      resetTimer();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, role]);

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
          refreshToken.current = await AsyncStorage.getItem("refreshToken");
          setUser(parsed);
          setRole(parsed.userRole); // assumes user has userRole
          api.setAuthToken(storedToken);

          // Start counting inactivity as soon as a session is restored.
          resetTimer();
        }
      } catch (err) {
        console.error("⚠️ Failed to load session:", err);
      } finally {
        setLoading(false);
      }
    };
    loadAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save (or deliberately don't save) the session, then activate it
  const startSession = async (
    res: { accessToken?: string; refreshToken?: string; user: User },
    remember: boolean
  ) => {
    if (!res.accessToken || !res.refreshToken)
      throw new Error("Invalid login response");

    if (remember) {
      await AsyncStorage.setItem("token", res.accessToken);
      await AsyncStorage.setItem("refreshToken", res.refreshToken);
      await AsyncStorage.setItem("user", JSON.stringify(res.user));
    } else {
      await AsyncStorage.multiRemove(["token", "refreshToken", "user"]);
    }

    refreshToken.current = res.refreshToken;
    api.setAuthToken(res.accessToken);
    setUser(res.user);
    setRole(res.user.userRole);

    // Start inactivity timer immediately after login.
    resetTimer();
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
