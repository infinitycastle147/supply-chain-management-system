import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@/lib/auth/auth-store";
import { isTokenExpired } from "@/lib/auth/token";
import type { Role } from "@/lib/types/auth";

export function RequireAuth({ children }: { children: ReactNode }) {
  const session = useAuthStore((state) => state.session);
  const location = useLocation();

  if (!session || isTokenExpired(session.token)) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const session = useAuthStore((state) => state.session);

  if (!session || isTokenExpired(session.token)) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(session.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  return children;
}
