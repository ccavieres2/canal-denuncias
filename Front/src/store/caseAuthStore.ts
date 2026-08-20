import { create } from "zustand";
import { setCaseToken } from "../api/client";

interface CaseAuthState {
  caseToken: string | null;
  trackingId: string | null;
  setCase: (token: string, trackingId: string) => void;
  clearCase: () => void;
}

const TOKEN_KEY = "canal_case_token";
const TRACKING_KEY = "canal_case_tracking";

const initialToken = sessionStorage.getItem(TOKEN_KEY);
if (initialToken) setCaseToken(initialToken);

export const useCaseAuthStore = create<CaseAuthState>((set) => ({
  caseToken: initialToken,
  trackingId: sessionStorage.getItem(TRACKING_KEY),
  setCase: (token, trackingId) => {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(TRACKING_KEY, trackingId);
    setCaseToken(token);
    set({ caseToken: token, trackingId });
  },
  clearCase: () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TRACKING_KEY);
    setCaseToken(null);
    set({ caseToken: null, trackingId: null });
  },
}));
