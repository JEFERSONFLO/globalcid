import { Button as MUIButton, useTheme } from "@mui/material";
import { ChevronDown, ChevronUp, HelpCircle, LogOut, X } from "lucide-react";
import { useState } from "react";
import { useCompany } from "../../features/company/hook/useCompany";
import { Button } from "../../ui/buttons/Buttons";
import { useAccess } from "../../hooks/useAccess";
import { getFilteredRoutes, useAppRoutes, type RouteItem } from "../../routers/routes";

export interface AsideProps {
    sidebarOpen: boolean;
    setSidebarOpen: (open: boolean) => void;
    setActiveNav: (nav: string) => void;
    navigate: (path: string) => void;
    activeNav: string;
    onLogout?: () => void;
}

export function Aside({
    sidebarOpen,
    setSidebarOpen,
    setActiveNav,
    navigate,
    activeNav,
    onLogout,
}: AsideProps) {
    const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>(
        {}
    );
    const [collapsed, setCollapsed] = useState(false);
    const { data } = useCompany();
    const { data: accessData } = useAccess();
    const theme = useTheme();

    // Obtener permisos del usuario - accessData es un array
    const userPermissions = accessData?.[0]?.permissions?.map((p) => p.key) || [];
    const appRoutes = useAppRoutes();
    // Filtrar rutas según permisos
    const filteredRoutes = getFilteredRoutes(appRoutes, userPermissions, accessData?.[0]?.role?.name);

    const toggleSubmenu = (itemId: string) => {
        setExpandedMenus((prev) => {
            const isCurrentlyOpen = !!prev[itemId];
            return isCurrentlyOpen ? {} : { [itemId]: true };
        });
    };

    const handleNavigation = (item: RouteItem) => {
        setActiveNav(item.id);
        navigate(item.path);
        setSidebarOpen(false);
    };

    const isItemActive = (item: RouteItem): boolean => {
        if (item.id === activeNav) return true;
        if (item.children) {
            return item.children.some((child) => child.id === activeNav);
        }
        return false;
    };

    const getInitials = (name: string) =>
        name
            .split(" ")
            .map((word) => word[0])
            .join("")
            .toUpperCase();

    const companyName = data?.name || "Empresa";
    const logoUrl =
        data?.publicData?.logoUrl ??
        "data:image/png;base64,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";

    return (
        <aside
            className={`border-r-2 fixed inset-y-0 left-0 z-30 transform px-4 py-6 transition-all duration-300 ease-in-out lg:relative lg:translate-x-0
                ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} 
                ${collapsed ? "w-20" : "w-64"}`}
            style={{
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
                borderColor: theme.palette.divider,
            }}
            aria-label="Sidebar navigation"
        >
            {/* Header */}
            <div className="mb-8 flex items-center justify-between px-2">
                <div className="flex items-center space-x-3 select-none cursor-pointer">
                    <div
                        className="flex h-9 w-9 items-center justify-center rounded-lg overflow-hidden"
                        onClick={() => setCollapsed(!collapsed)}
                        style={{ backgroundColor: theme.palette.primary.main }}
                    >
                        {logoUrl ? (
                            <img
                                src={logoUrl}
                                alt={companyName}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <span className="text-sm font-bold text-white">
                                {getInitials(companyName)}
                            </span>
                        )}
                    </div>

                    {!collapsed && (
                        <span
                            className="text-sm font-bold "
                            style={{ color: theme.palette.text.primary }}
                        >
                            {companyName}
                        </span>
                    )}
                </div>
                {!collapsed && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </Button>
                )}
            </div>

            {/* Navigation - Espacio reservado para el footer */}
            <div className="relative" style={{ height: "calc(100vh - 200px)" }}>
                <nav
                    className="space-y-1.5 px-1 pt-1"
                    style={{
                        overflow: "auto",
                        height: "100%",
                        paddingBottom: "80px", // Espacio para el footer
                    }}
                >
                    {filteredRoutes.map((item) => (
                        <div key={item.id} className="relative select-none">
                            <Button
                                variant={isItemActive(item) ? "default" : "ghost"}
                                className="w-full justify-between rounded-md px-3 py-2.5"
                                onClick={() =>
                                    item.children
                                        ? toggleSubmenu(item.id)
                                        : handleNavigation(item)
                                }
                                aria-expanded={
                                    item.children ? expandedMenus[item.id] : undefined
                                }
                                aria-controls={item.children ? `submenu-${item.id}` : undefined}
                                style={{
                                    backgroundColor: isItemActive(item)
                                        ? theme.palette.action.selected
                                        : "transparent",
                                    color: theme.palette.text.primary,
                                }}
                            >
                                <div className="flex items-center">
                                    <span className="mr-3">{item.icon}</span>
                                    {!collapsed && (
                                        <span className="text-sm font-medium">{item.label}</span>
                                    )}
                                </div>
                                {!collapsed &&
                                    item.children &&
                                    (expandedMenus[item.id] ? (
                                        <ChevronUp size={18} />
                                    ) : (
                                        <ChevronDown size={18} />
                                    ))}
                            </Button>

                            {item.children && (
                                <div>
                                    {collapsed ? (
                                        expandedMenus[item.id] && (
                                            <div
                                                className="fixed  left-full ml-2 w-56 rounded-lg border shadow-lg z-40 p-2 gap-2 flex flex-col right-1"
                                                onMouseLeave={() => setExpandedMenus({})}
                                                style={{
                                                    backgroundColor: theme.palette.background.paper,
                                                    borderColor: theme.palette.divider,
                                                    boxShadow:
                                                        "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                                                    maxHeight: "calc(100vh - 150px)",
                                                    overflowY: "auto",
                                                }}
                                            >
                                                <div className="p-2 gap-2 flex flex-col">
                                                    {item.children.map((sub) => (
                                                        <Button
                                                            key={sub.id}
                                                            variant={
                                                                activeNav === sub.id ? "default" : "ghost"
                                                            }
                                                            className="w-full justify-start rounded-md px-3 py-2 text-sm hover:bg-opacity-10"
                                                            onClick={() => handleNavigation(sub)}
                                                            style={{
                                                                backgroundColor:
                                                                    activeNav === sub.id
                                                                        ? theme.palette.action.selected
                                                                        : "transparent",
                                                                color: theme.palette.text.primary,
                                                            }}
                                                        >
                                                            <span className="mr-2">{sub.icon}</span>
                                                            {sub.label}
                                                        </Button>
                                                    ))}
                                                </div>
                                            </div>
                                        )
                                    ) : (
                                        <div
                                            id={`submenu-${item.id}`}
                                            className={`ml-4 overflow-hidden flex flex-col gap-1 pl-2 pb-[4px] pr-2 transition-all duration-300 ease-in-out ${expandedMenus[item.id] ? "max-h-96" : "max-h-0"
                                                }`}
                                            aria-hidden={!expandedMenus[item.id]}
                                        >
                                            {item.children.map((sub) => (
                                                <Button
                                                    key={sub.id}
                                                    variant={activeNav === sub.id ? "default" : "ghost"}
                                                    className="mt-1 w-full justify-start rounded-md px-3 py-2 text-sm"
                                                    onClick={() => handleNavigation(sub)}
                                                    style={{
                                                        backgroundColor:
                                                            activeNav === sub.id
                                                                ? theme.palette.action.selected
                                                                : "transparent",
                                                        color: theme.palette.text.primary,
                                                    }}
                                                >
                                                    <span className="mr-2">{sub.icon}</span>
                                                    <span className="" style={{ textAlign: "start" }}>
                                                        {sub.label}
                                                    </span>
                                                </Button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </nav>
            </div>

            {/* Footer buttons - Fijo en la parte inferior */}
            <div
                className="absolute bottom-0 left-0 right-0 space-y-1.5 px-4 py-6 z-40"
                style={{
                    backgroundColor: theme.palette.background.paper,
                    color: theme.palette.text.primary,
                    borderTop: `1px solid ${theme.palette.divider}`,
                    boxShadow: "0 -4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
            >
                <MUIButton
                    fullWidth={!collapsed}
                    variant="text"
                    startIcon={<HelpCircle size={18} />}
                    sx={{
                        justifyContent: collapsed ? "center" : "flex-start",
                        color: theme.palette.text.primary,
                        fontWeight: 500,
                        textTransform: "none",
                        fontSize: "0.875rem",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        "&:hover": {
                            backgroundColor: theme.palette.action.hover,
                        },
                    }}
                    onClick={() => console.log("Navigate to help center")}
                >
                    {!collapsed ? "Help Center" : null}
                </MUIButton>

                <MUIButton
                    fullWidth={!collapsed}
                    variant="text"
                    startIcon={<LogOut size={18} />}
                    sx={{
                        justifyContent: collapsed ? "center" : "flex-start",
                        color: theme.palette.text.primary,
                        fontWeight: 500,
                        textTransform: "none",
                        fontSize: "0.875rem",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        "&:hover": {
                            backgroundColor: theme.palette.action.hover,
                        },
                    }}
                    onClick={onLogout}
                >
                    {!collapsed ? "Logout" : null}
                </MUIButton>
            </div>
        </aside>
    );
}