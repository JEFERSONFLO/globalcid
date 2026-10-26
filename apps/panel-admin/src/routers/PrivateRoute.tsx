import { Navigate } from "react-router";
import { useAuthCheck } from "../hooks/useAuthCheck";
import type { JSX } from "react/jsx-runtime";

interface PrivateRouteProps {
  children: JSX.Element;
}

export const PrivateRoute = ({ children }: PrivateRouteProps) => {
  const { loading, isAuthenticated, status, refetch } = useAuthCheck();

  if (loading) return <div>Cargando...</div>;

  if (status === "unavailable") {
    return (
      <div>
        No se pudo verificar la sesión.{" "}
        <button onClick={() => void refetch()}>Reintentar</button>
      </div>
    );
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};
