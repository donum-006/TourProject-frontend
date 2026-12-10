import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ApiError, signup, signupAdmin, getMyTours } from "../api/client";
import type { Credentials } from "../api/client";

interface AuthContextValue {
  credentials: Credentials | null;
  isAdmin: boolean;
  setIsAdmin: (value: boolean) => void;
  signIn: (username: string, password: string) => Promise<boolean>;
  signUp: (username: string, password: string) => Promise<{ ok: boolean; conflict?: boolean; message?: string }>;
  signUpAdmin: (username: string, password: string) => Promise<{ ok: boolean; conflict?: boolean }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "tourproject.auth";
const ADMIN_KEY = "tourproject.isAdmin";
export function AuthProvider({ children }: { children: ReactNode }) {
  const [credentials, setCredentials] = useState<Credentials | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Credentials;
      if (typeof parsed.username === "string" && typeof parsed.password === "string") {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });
const [isAdmin, setIsAdminState] = useState<boolean>(() => {
  try {
    return localStorage.getItem(ADMIN_KEY) === "true";
  } catch {
    return false;
  }
});

const setIsAdmin = useCallback((value: boolean) => {
  setIsAdminState(value);
  try {
    if (value) {
      localStorage.setItem(ADMIN_KEY, "true");
    } else {
      localStorage.removeItem(ADMIN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}, []);
  // The backend does not expose the user's role to the browser, so admin
  // actions are attempted for any signed-in user and rejected with a 403
  // (surfaced as a friendly message) when the account lacks ROLE_ADMIN.

  const signIn = useCallback(async (username: string, password: string) => {
    try {
      // Verify credentials with an authenticated call; a 401 throws.
      await getMyTours({ username, password });
      setCredentials({ username, password });
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ username, password }));
      const cleanUser = username.trim().toLowerCase();
  setIsAdmin(["admin", "admin2", "admin3", "jo", "newadmin"].includes(cleanUser) || cleanUser.startsWith("admin"));
      return true;
    } catch {
      return false;
    }
  }, [setIsAdmin]);

  const signUp = useCallback(async (username: string, password: string) => {
    try {
      await signup({ username, password });
      setCredentials({ username, password });
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ username, password }));
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        return { ok: false, conflict: true };
      }
      if (err instanceof ApiError && err.message) {
        return { ok: false, message: err.message };
      }
      return { ok: false };
    }
  }, []);

  const signUpAdmin = useCallback(
    async (username: string, password: string) => {
      if (!credentials) return { ok: false };
      try {
        await signupAdmin({ username, password }, credentials);
        return { ok: true };
      } catch (err) {
        if (err instanceof ApiError && err.status === 409) {
          return { ok: false, conflict: true };
        }
        return { ok: false };
      }
    },
    [credentials],
  );

  const signOut = useCallback(() => {
    setCredentials(null);
    setIsAdmin(false);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const value = useMemo<AuthContextValue>(
  () => ({ credentials, isAdmin, setIsAdmin, signIn, signUp, signUpAdmin, signOut }),
  [credentials, isAdmin, setIsAdmin, signIn, signUp, signUpAdmin, signOut],
);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
