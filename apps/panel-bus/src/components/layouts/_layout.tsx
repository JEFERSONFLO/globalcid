// components/layouts/_layout.tsx
import { Box, Fab, useTheme as useMuiTheme } from "@mui/material";
import { SunMoon } from "lucide-react"; // icono de toggle
import { useEffect, useState } from "react";
import { matchPath, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAppRoutes, type RouteItem } from "../../routers/routes";

import { onMessage } from "firebase/messaging";
import { useLogout } from "../../features/auth/auth/hooks/useLogout";
import { messaging } from "../../firebase/firebase";
import { ToastNotification } from "../../ui/Toas/ToastNotification";
import { Aside } from "./_aside";
import { _Header } from "./_headet";
interface LayoutProps {
    toggleTheme: () => void;
    mode: "light" | "dark";
}
export function Layout({ toggleTheme }: LayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeNav, setActiveNav] = useState("dashboard");
    const navigate = useNavigate();
    const location = useLocation();
    const { mutate: logout } = useLogout();
    const [toastData, setToastData] = useState<{
        open: boolean;
        title?: string;
        message: string;
        severity?: "success" | "error" | "info" | "warning";
    } | null>(null); 

    const muiTheme = useMuiTheme();
    const appRoutes = useAppRoutes();
    useEffect(() => {
        const findActiveRoute = (path: string, routes: RouteItem[]): string | undefined => {
            for (const route of routes) {
                if (route.children) {
                    for (const child of route.children) {
                        if (matchPath({ path: child.path, end: true }, path)) return child.id;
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

    const handleLogout = () => {
        logout();
    };
    useEffect(() => {
        const unsubscribe = onMessage(messaging, (payload) => {
            console.log('📬 Notificación en foreground:', payload);

            const title = payload.notification?.title ?? "Notificación";
            const body = payload.notification?.body ?? "";

            setToastData({
                open: true,
                title,
                message: body,
                severity: "info",
            });
        });

        return () => unsubscribe();
    }, []);
    const handleCloseToast = () => {
        setToastData(null); 
    };

    return (
        <Box className="flex h-screen" sx={{ bgcolor: "background.default", color: "text.primary", position: "relative" }}>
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
                onLogout={handleLogout}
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
                <SunMoon size={20} />
            </Fab>
        </Box>
    );
}
