import { create } from "zustand";
import type { CurrentUser } from "../types";

interface AdminAuthState {
  accessToken: string | null;
  user: CurrentUser | null;
  setSession: (token: string, user: CurrentUser) => void;
  setUser: (user: CurrentUser) => void;
  logout: () => void;
}

const STORAGE_KEY = "canal_admin_token";

export const useAdminAuthStore = create<AdminAuthState>((set) => ({
  accessToken: sessionStorage.getItem(STORAGE_KEY),
  user: null,
  setSession: (token, user) => {
    sessionStorage.setItem(STORAGE_KEY, token);
    set({ accessToken: token, user });
  },
  setUser: (user) => set({ user }),
  logout: () => {
    sessionStorage.removeItem(STORAGE_KEY);
    set({ accessToken: null, user: null });
  },
}));
