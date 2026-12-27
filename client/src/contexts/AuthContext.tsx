import React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { adminService } from "@/services/admin.service";
import type { SessionUserDTO } from "@/types";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["auth", "session"],
    queryFn: () => adminService.getSession(),
    staleTime: 60_000,
    retry: false,
  });

  const user = data?.user ?? null;
  const isAdmin =
    Boolean(user) &&
    user?.accountType === "admin" &&
    (user.role === "admin" || user.role === "super_admin");

  const refreshSession = async () => {
    await queryClient.invalidateQueries({ queryKey: ["auth", "session"] });
  };

  const setUserSession = (nextUser: SessionUserDTO | null) => {
    queryClient.setQueryData(["auth", "session"], { user: nextUser });
  };

  const logout = async () => {
    await adminService.logout();
    queryClient.setQueryData(["auth", "session"], { user: null });
    queryClient.removeQueries({ queryKey: ["admin"] });
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, isAdmin, refreshSession, setUserSession, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
