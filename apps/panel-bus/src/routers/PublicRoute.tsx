
import type { JSX } from "react/jsx-runtime";

import { Navigate, useLocation } from "react-router-dom";
import { useAuthCheck } from "../hooks/useAuthCheck";

export const PublicRoute = ({ children }: { children: JSX.Element }) => {
  const { loading, isAuthenticated } = useAuthCheck();
  const location = useLocation();

  if (loading) return <div>Cargando...</div>;

  if (isAuthenticated && location.pathname === "/login") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};