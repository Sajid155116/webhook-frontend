"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  ApiError,
  getCurrentUser,
  homePathForRole,
  login as loginRequest,
  logout as logoutRequest,
  registerOrganization,
  type UserProfile,
} from "@/lib/api";

type AuthContextValue = {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    organization_name: string;
    owner_name: string;
    email: string;
    password: string;
    confirm_password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const profile = await getCurrentUser();
      setUser(profile);
    } catch (error) {
      setUser(null);
      if (!(error instanceof ApiError) || error.status !== 401) {
        throw error;
      }
    }
  }, []);

  useEffect(() => {
    void refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      refreshUser,
      async login(email, password) {
        const response = await loginRequest({ email, password });
        setUser(response.user);
        router.replace(homePathForRole(response.user.role));
      },
      async register(payload) {
        const response = await registerOrganization(payload);
        setUser(response.user);
        router.replace("/dashboard");
      },
      async logout() {
        await logoutRequest();
        setUser(null);
        router.replace("/login");
      },
    }),
    [loading, refreshUser, router, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
