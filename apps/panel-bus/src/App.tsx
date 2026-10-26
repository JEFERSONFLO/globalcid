import { CssBaseline, ThemeProvider } from "@mui/material";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import type { JSX } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import { Layout } from "./components/layouts/_layout";
import { useNotificationStream } from "./features/Notification/hook/useNotification";
import NotificationDetailPage from "./features/Notification/pages/NotificationDetailPage";
import LoginPage from "./features/auth/auth/page/login";
import RecoverPage from "./features/auth/recover/pages/recover.page";
import { useAccess } from "./hooks/useAccess";
import { useFirebaseNotifications } from "./hooks/useFirebaseNotifications";
import { useTheme } from "./hooks/useTheme";
import { PrivateRoute } from "./routers/PrivateRoute";
import { PublicRoute } from "./routers/PublicRoute";
import { hasPermission, useAppRoutes } from "./routers/routes";

// Componente para rutas protegidas con validación de permisos
const PermissionRoute = ({
  children,
  requiredPermissions
}: {
  children: JSX.Element;
  requiredPermissions?: string[];
}) => {
  const { data: accessData, isLoading } = useAccess();

  // Mientras carga o no hay datos, mostrar loading
  if (isLoading || !accessData || !accessData[0]) {
    return <div>Cargando permisos...</div>;
  }

  // Obtener permisos del usuario de forma segura - accessData es un array
  const userPermissions = accessData[0]?.permissions?.map((p) => p.key) || [];

  // Verificar si tiene permisos
  if (!hasPermission(requiredPermissions, userPermissions)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  useFirebaseNotifications();
  useNotificationStream();
  const { theme, toggleTheme, mode } = useTheme();
  const appRoutes = useAppRoutes();
  return (
    <DndProvider backend={HTML5Backend}>
      <ThemeProvider theme={theme}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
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
                  <RecoverPage toggleTheme={toggleTheme} mode={mode} />
                </PublicRoute>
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
                  {route.element && (
                    <Route
                      index
                      element={
                        <PrivateRoute>
                          <PermissionRoute requiredPermissions={route.requiredPermissions}>
                            {route.element}
                          </PermissionRoute>
                        </PrivateRoute>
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
                          <PrivateRoute>
                            <PermissionRoute requiredPermissions={child.requiredPermissions}>
                              {child.element!}
                            </PermissionRoute>
                          </PrivateRoute>
                        }
                      />
                    ))}
                </Route>
              ))}
              <Route
                path="/notifications/:notificationId"
                element={
                  <PrivateRoute>
                    <PermissionRoute requiredPermissions={["view_notifications"]}>
                      <NotificationDetailPage />
                    </PermissionRoute>
                  </PrivateRoute>
                }
              />
            </Route>
          </Routes>
        </LocalizationProvider>
      </ThemeProvider>
    </DndProvider>
  );
}

export default App;
