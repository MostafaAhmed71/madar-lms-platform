import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authApi, User } from "@/lib/api/auth";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  setAuth: (user: User, accessToken: string) => void;
  clearAuth: () => void;
  refreshSession: () => Promise<boolean>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isLoading: false,

      setAuth: (user, accessToken) => set({ user, accessToken }),

      clearAuth: () => set({ user: null, accessToken: null }),

      refreshSession: async () => {
        try {
          const data = await authApi.refreshToken();
          set({ user: data.user, accessToken: data.accessToken });
          return true;
        } catch {
          set({ user: null, accessToken: null });
          return false;
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } finally {
          set({ user: null, accessToken: null });
        }
      },
    }),
    {
      name: "madar-auth",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
      }),
    }
  )
);

export function useIsAuthenticated() {
  return useAuthStore((s) => !!s.accessToken && !!s.user);
}
