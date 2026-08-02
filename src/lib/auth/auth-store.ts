import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Session } from "@/lib/types/auth";
import { isTokenExpired } from "@/lib/auth/token";

interface AuthState {
  session: Session | null;
  setSession: (session: Session) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      clearSession: () => set({ session: null }),
    }),
    {
      name: "auth-session",
      // Only the fields a session needs — never a password.
      partialize: (state) => ({ session: state.session }),
    },
  ),
);

export function getValidSession(): Session | null {
  const { session } = useAuthStore.getState();
  if (!session || isTokenExpired(session.token)) return null;
  return session;
}
