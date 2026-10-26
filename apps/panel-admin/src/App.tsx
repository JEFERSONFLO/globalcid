import { Navigate, Route, Routes } from "react-router";
import "./App.css";
import LoginPage from "./features/auth/auth/page/login";
import RecoverPasswordPage from "./features/auth/recover/pages/RecoverPasswordPage";
import ResetPasswordPage from "./features/auth/recover/pages/ResetPasswordPage";
import { appRoutes } from "./routers/routes";
import { Layout } from "./components/layouts/_layout";
import { PrivateRoute } from "./routers/PrivateRoute";
import { PublicRoute } from "./routers/PublicRoute";
import { useFirebaseNotifications } from "./hooks/useFirebaseNotifications";
import { useTheme } from "./hooks/useTheme";
import { CssBaseline, ThemeProvider } from "@mui/material";
import PricingLanding from "./components/bus-rental/PricingLanding";
import SubscriptionSuccess from "./components/bus-rental/SubscriptionSuccess";
import { useAccess } from "./hooks/useAccess";
import type { JSX } from "react";
import { getPermissionAccessState } from "./features/auth/session/session.contract";
import { AccessDenied } from "./features/auth/access/AccessDenied";




const PermissionRoute = ({
  children,
  requiredPermissions
}: {
  children: JSX.Element;
  requiredPermissions?: string[];
}) => {
  const { data: accessData, isLoading, isError, refetch } = useAccess();
  const userPermissions = accessData?.permissions?.map((p) => p.key) || [];
  const accessState = getPermissionAccessState(
    requiredPermissions,
    userPermissions,
    isLoading,
    isError,
  );

  if (accessState === "loading") {
    return <div>Cargando permisos...</div>;
  }
  if (accessState === "unavailable") {
    return <AccessDenied unavailable onRetry={() => void refetch()} />;
  }
  if (accessState === "denied") {
    return <AccessDenied />;
  }

  return children;
};

function App() {
  useFirebaseNotifications();

  const { theme, toggleTheme, mode } = useTheme();

  return (
    <ThemeProvider theme={theme}>
      {" "}
      <CssBaseline />
      <Routes>
        {/* Ruta pública */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage toggleTheme={toggleTheme} mode={mode} />
            </PublicRoute>
          }
        />
        <Route
          path="/recover"
          element={
            <PublicRoute>
              <RecoverPasswordPage toggleTheme={toggleTheme} mode={mode} />
            </PublicRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <PublicRoute>
              <ResetPasswordPage toggleTheme={toggleTheme} mode={mode} />
            </PublicRoute>
          }
        />
        <Route
          path="/Pricing"
          element={
            /*   <PublicRoute> */
            <PricingLanding />
            /*  </PublicRoute> */
          }
        />
        <Route
          path="/Success"
          element={
            /*   <PublicRoute> */
            <SubscriptionSuccess />
            /*  </PublicRoute> */
          }
        />

        {/* Rutas protegidas con layout */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout toggleTheme={toggleTheme} mode={mode} />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          {appRoutes.map((route) => (
            <Route key={route.id} path={route.path}>
              {route.element && !route.children && (
                <Route
                  index
                  element={
                    <PermissionRoute requiredPermissions={route.requiredPermissions}>
                      {route.element}
                    </PermissionRoute>
                  }
                />
              )}
              {route.children
                ?.filter((child) => child.element)
                .map((child) => (
                  <Route
                    key={child.id}
                    path={child.path.replace(route.path, "").replace(/^\//, "")}
                    element={
                      <PermissionRoute requiredPermissions={child.requiredPermissions}>
                        {child.element!}
                      </PermissionRoute>}
                  />
                ))}
            </Route>
          ))}
        </Route>
      </Routes>
    </ThemeProvider>
  );
}

export default App;
