import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Curtain from "@/components/Curtain";
import { api, SESSION_EXPIRED } from "./api";

const AuthContext = createContext(null);
const ME = ["me"];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Where each kind of account starts. Every log-in lands here, never on the last person's page.
export const homeFor = (user) =>
  user?.role === "admin" ? (user.admin_role === "SUPER_ADMIN" ? "/admin" : "/admin/verification") : "/home";

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  // The curtain over logging in, signing up and logging out: { kind, name, lifting }
  const [curtain, setCurtain] = useState(null);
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
    // Roll the coat over the screen, swap the session underneath once it covers everything, then lift it
    // off the page that appears. `work` runs while the coat rolls; the swap waits for both.
    const behindCurtain = async (cover, work, swap) => {
      setCurtain(cover);
      const [result] = await Promise.all([work(), wait(900)]);
      const next = swap(result);
      setCurtain({ ...cover, lifting: true });
      wait(520).then(() => setCurtain(null));
      return next;
    };
    // Logging in: the details are checked first, so a wrong password shows on the form with no curtain
    const enter = async (kind, me) => behindCurtain({ kind, name: me?.fname }, async () => {}, () => startSession(me));

    return {
      user: user ?? null,
      loading: isPending,
      failed: isError && error,
      retry: refetch,
      // Once the session is set, the log-in pages send the person to homeFor(user) on their own
      login: async (body) => {
        await api.auth.login(body);
        return enter("in", await api.auth.me());
      },
      signup: async (kind, body) => {
        await api.auth.signup(kind, body);
        return enter("new", await api.auth.me());
      },
      logout: () => behindCurtain({ kind: "out" }, () => api.auth.logout().catch(() => {}), () => startSession(null)),
      endSession: () => startSession(null),
      setUser: (next) => queryClient.setQueryData(ME, next),
      reload: () => queryClient.invalidateQueries({ queryKey: ME }),
    };
  }, [user, isPending, isError, error, refetch, queryClient]);

  return (
    <AuthContext.Provider value={value}>
      {children}
      {curtain && <Curtain {...curtain} />}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
