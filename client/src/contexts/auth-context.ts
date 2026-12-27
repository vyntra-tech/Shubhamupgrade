import { createContext, useContext } from "react";
import type { SessionUserDTO } from "@/types";

export interface AuthContextValue {
  user: SessionUserDTO | null;
  isLoading: boolean;
  isAdmin: boolean;
  refreshSession: () => Promise<void>;
  setUserSession: (user: SessionUserDTO | null) => void;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
