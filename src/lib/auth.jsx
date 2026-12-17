import { createContext, useContext, useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, SESSION_EXPIRED } from "./api";

const AuthContext = createContext(null);
const ME = ["me"];

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data: user, isPending, isError, error, refetch } = useQuery({
    queryKey: ME,
    // Not being signed in is a normal answer, and 404 means the account was deleted; anything else is a real failure
    queryFn: () => api.auth.me().catch((err) => {
      if ([401, 403, 404].includes(err.status)) return null;
      throw err;
    }),
    staleTime: 5 * 60_000,
  });

  useEffect(() => {
    const onExpired = () => queryClient.setQueryData(ME, null);
    window.addEventListener(SESSION_EXPIRED, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED, onExpired);
  }, [queryClient]);

  const value = useMemo(() => {
    const startSession = (next) => {
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== "me" }); // never show the last person's data
      queryClient.setQueryData(ME, next);
      return next;
    };
    return {
      user: user ?? null,
      loading: isPending,
      failed: isError && error,
      retry: refetch,
      login: async (body) => {
        await api.auth.login(body);
        return startSession(await api.auth.me());
      },
      signup: async (kind, body) => {
        await api.auth.signup(kind, body);
        return startSession(await api.auth.me());
      },
      logout: async () => {
        await api.auth.logout().catch(() => {});
        startSession(null);
      },
      endSession: () => startSession(null),
      setUser: (next) => queryClient.setQueryData(ME, next),
      reload: () => queryClient.invalidateQueries({ queryKey: ME }),
    };
  }, [user, isPending, isError, error, refetch, queryClient]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
