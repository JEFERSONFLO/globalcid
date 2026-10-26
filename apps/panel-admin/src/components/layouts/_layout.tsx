// components/layouts/_layout.tsx
import { Box, Fab, useTheme } from "@mui/material";
import { onMessage } from "firebase/messaging";
import { Moon, Sun } from "lucide-react"; // icono de toggle
import { useEffect, useState } from "react";
import { matchPath, Outlet, useLocation, useNavigate } from "react-router";
import { messaging } from "../../firebase/firebase";
import { appRoutes, type RouteItem } from "../../routers/routes";
import { logoutservice } from "../../services/logout.service";
import { ToastNotification } from "../../ui/Toas/ToastNotification";
import { Aside } from "./_aside";
import { _Header } from "./_headet";
interface LayoutProps {
    toggleTheme: () => void;
    mode: "light" | "dark";
}
export function Layout({ toggleTheme, mode }: LayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeNav, setActiveNav] = useState("dashboard");
    const navigate = useNavigate();
    const location = useLocation();

    const [toastData, setToastData] = useState<{
        open: boolean;
        title?: string;
        message: string;
        severity?: "success" | "error" | "info" | "warning";
    } | null>(null); // estado para el toast

    const muiTheme = useTheme();

    useEffect(() => {
        const findActiveRoute = (
            path: string,
            routes: RouteItem[]
        ): string | undefined => {
            for (const route of routes) {
                if (route.children) {
                    for (const child of route.children) {
                        if (matchPath({ path: child.path, end: true }, path))
                            return child.id;
                    }
                }
                if (matchPath({ path: route.path, end: true }, path)) return route.id;
            }
            return undefined;
        };

        const matchedId = findActiveRoute(location.pathname, appRoutes);
        if (matchedId && matchedId !== activeNav) {
            setActiveNav(matchedId);
        }
    }, [location.pathname]);

    const [loggingOut, setLoggingOut] = useState(false);
    const logout = async () => {
        if (loggingOut) return;
        setLoggingOut(true);
        try {
            await logoutservice();
            navigate("/login", { replace: true });
        } catch {
            setToastData({
                open: true,
                message: "No se pudo cerrar la sesión. Inténtalo nuevamente.",
                severity: "error",
            });
        } finally {
            setLoggingOut(false);
        }
    };
    useEffect(() => {
        const unsubscribe = onMessage(messaging, (payload) => {
            console.log("📬 Notificación en foreground:", payload);

            const title = payload.notification?.title ?? "Notificación";
            const body = payload.notification?.body ?? "";

            setToastData({
                open: true,
                title,
                message: body,
                severity: "info", // puedes personalizar según payload.data.tipo si quieres
            });
        });

        return () => unsubscribe();
    }, []);
    const handleCloseToast = () => {
        setToastData(null); // limpia el toast
    };

    return (
        <Box
            className="flex h-screen  overflow-hidden  max-h-[100vh]"
            sx={{
                bgcolor: "background.default",
                color: "text.primary",
                position: "relative",
            }}
        >
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black/50 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
            {toastData && (
                <ToastNotification
                    open={toastData.open}
                    title={toastData.title}
                    message={toastData.message}
                    severity={toastData.severity}
                    autoHideDuration={5000}
                    onClose={() => handleCloseToast()}
                />
            )}

            <Aside
                activeNav={activeNav}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                setActiveNav={setActiveNav}
                navigate={navigate}
                onLogout={logout}
            />

            {/* Main content */}
            <div className="flex flex-1 flex-col overflow-hidden">
                <_Header setSidebarOpen={setSidebarOpen} activeNav={activeNav} />

                <main className="flex-1 overflow-y-auto p-6 ">
                    <div className="mx-auto max-w-7xl">
                        <Outlet />
                    </div>
                </main>
            </div>

            {/* Floating Theme Toggle Button */}
            <Fab
                onClick={toggleTheme}
                color="primary"
                size="small"
                sx={{
                    position: "fixed",
                    bottom: 24,
                    right: 24,
                    bgcolor: muiTheme.palette.background.paper,
                    color: muiTheme.palette.text.primary,
                    "&:hover": {
                        bgcolor: muiTheme.palette.background.paper,
                    },
                }}
            >
                {mode === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </Fab>
        </Box>
    );
}
