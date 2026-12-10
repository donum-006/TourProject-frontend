import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ApiError,
  getMyTours,
  isAdminRole,
  normalizeRole,
  resolveUserRole,
  signup,
  signupAdmin,
} from "../api/client";
import type { Credentials, NormalizedRole } from "../api/client";

interface AuthContextValue {
  credentials: Credentials | null;
  role: NormalizedRole | null;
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
const ROLE_KEY = "tourproject.role";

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

  const [role, setRoleState] = useState<NormalizedRole | null>(() => {
    try {
      const storedRole = normalizeRole(localStorage.getItem(ROLE_KEY));
      if (storedRole) return storedRole;
      return localStorage.getItem(ADMIN_KEY) === "true" ? "ROLE_ADMIN" : null;
    } catch {
      return null;
    }
  });

  const verifiedKeyRef = useRef<string | null>(null);

  const persistRole = useCallback((nextRole: NormalizedRole | null) => {
    setRoleState(nextRole);
    try {
      if (nextRole) {
        localStorage.setItem(ROLE_KEY, nextRole);
      } else {
        localStorage.removeItem(ROLE_KEY);
      }
      if (isAdminRole(nextRole)) {
        localStorage.setItem(ADMIN_KEY, "true");
      } else {
        localStorage.removeItem(ADMIN_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setIsAdmin = useCallback(
    (value: boolean) => {
      persistRole(value ? "ROLE_ADMIN" : "ROLE_USER");
    },
    [persistRole],
  );

  const isAdmin = isAdminRole(role);

  useEffect(() => {
    if (!credentials) {
      verifiedKeyRef.current = null;
      return;
    }
    const key = `${credentials.username}:${credentials.password}`;
    if (verifiedKeyRef.current === key) return;

    let active = true;
    resolveUserRole(credentials)
      .then((resolvedRole) => {
        if (!active) return;
        verifiedKeyRef.current = key;
        persistRole(resolvedRole);
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          verifiedKeyRef.current = null;
          setCredentials(null);
          persistRole(null);
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch {
            // ignore storage errors
          }
        }
      });

    return () => {
      active = false;
    };
  }, [credentials, persistRole]);

  const signIn = useCallback(
    async (username: string, password: string) => {
      const creds = { username, password };
      try {
        // Verify credentials with an authenticated call; a 401 throws.
        await getMyTours(creds);
        const resolvedRole = await resolveUserRole(creds);
        verifiedKeyRef.current = `${creds.username}:${creds.password}`;
        setCredentials(creds);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(creds));
        persistRole(resolvedRole);
        return true;
      } catch {
        return false;
      }
    },
    [persistRole],
  );

  const signUp = useCallback(
    async (username: string, password: string) => {
      try {
        const created = await signup({ username, password });
        const creds = { username, password };
        const resolvedRole = normalizeRole(created.role) ?? "ROLE_USER";
        verifiedKeyRef.current = `${creds.username}:${creds.password}`;
        setCredentials(creds);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(creds));
        persistRole(resolvedRole);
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
    },
    [persistRole],
  );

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
    verifiedKeyRef.current = null;
    setCredentials(null);
    persistRole(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, [persistRole]);

  const value = useMemo<AuthContextValue>(
    () => ({ credentials, role, isAdmin, setIsAdmin, signIn, signUp, signUpAdmin, signOut }),
    [credentials, role, isAdmin, setIsAdmin, signIn, signUp, signUpAdmin, signOut],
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
