"use client";

import {
  createContext,
  useContext,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authService } from "@/services/api";
import type { MeResponse } from "@/services/type";

// Types

export type AuthUser = MeResponse["data"]["user"];

interface AuthContextValue {
  /** User hiện tại, null nếu chưa đăng nhập */
  user: AuthUser | null;
  /** true trong lần fetch đầu tiên (chưa có dữ liệu) */
  isLoading: boolean;
  /** true khi đang re-fetch ngầm */
  isFetching: boolean;
  /** true nếu đã xác nhận đã đăng nhập */
  isAuthenticated: boolean;
  /** Invalidate cache để fetch lại user (dùng sau login / logout) */
  refresh: () => Promise<void>;
}

// Context

const AuthContext = createContext<AuthContextValue | null>(null);

// Provider

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useQuery<MeResponse, Error>({
    queryKey: ["auth", "me"],
    queryFn: () => authService.getMe(),
    enabled: typeof window !== "undefined",
    // Không throw lỗi nếu 401 (chưa đăng nhập) — coi như null
    retry: false,
    staleTime: 5 * 60 * 1000,  // Cache 5 phút
    refetchOnWindowFocus: true, // Re-check khi tab được focus
    throwOnError: false,
  });

  const user = data?.data?.user ?? null;

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isFetching,
        isAuthenticated: user !== null,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
