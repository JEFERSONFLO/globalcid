import { Navigate } from "react-router-dom";
import { useAuthCheck } from "../hooks/useAuthCheck";
import type { JSX } from "react/jsx-runtime";

interface PrivateRouteProps {
  children: JSX.Element;
}

export const PrivateRoute = ({ children }: PrivateRouteProps) => {
  const { loading, isAuthenticated } = useAuthCheck();

  if (loading) return <div>Cargando...</div>;

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};