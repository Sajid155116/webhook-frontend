"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/auth/AuthProvider";
import { homePathForRole } from "@/lib/api";

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) {
      return;
    }
    router.replace(user ? homePathForRole(user.role) : "/login");
  }, [loading, router, user]);

  return (
    <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
      Loading workspace...
    </div>
  );
}
