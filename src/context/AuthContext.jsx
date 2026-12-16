import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authService } from "../services/authService.js";
import { refreshSession } from "../services/apiClient.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrateSession = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authService.me();
      setUser(res?.data?.user ?? res?.user ?? null);
    } catch (err) {
      if (err?.status === 401) {
        try {
          await refreshSession();
          const retryRes = await authService.me();
          setUser(retryRes?.data?.user ?? retryRes?.user ?? null);
          return;
        } catch {
          setUser(null);
          return;
        }
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setLoading(false);
    };
    window.addEventListener("shatably:session-expired", onExpired);
    return () => window.removeEventListener("shatably:session-expired", onExpired);
  }, []);

  const login = async (credentials) => {
    await authService.login(credentials);
    const meRes = await authService.me();
    const resolvedUser = meRes?.data?.user ?? null;
    setUser(resolvedUser);
    return resolvedUser;
  };

  const signupClient = async (payload) => {
    const res = await authService.signupClient(payload);
    const resolvedUser = res?.data?.user ?? null;
    setUser(resolvedUser);
    return resolvedUser;
  };

  const signupProvider = async (payload) => {
    const res = await authService.signupProvider(payload);
    const resolvedUser = res?.data?.user ?? null;
    setUser(resolvedUser);
    return resolvedUser;
  };

  const updateUser = (patch) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : patch));
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signupClient,
        signupProvider,
        updateUser,
        logout,
        refreshMe: hydrateSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
