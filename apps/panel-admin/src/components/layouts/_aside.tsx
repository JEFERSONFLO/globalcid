import { Button as MUIButton, useTheme } from "@mui/material";
import { ChevronDown, ChevronUp, HelpCircle, LogOut, X } from "lucide-react";
import { useState } from "react";
import { appRoutes, type RouteItem, getFilteredRoutes } from "../../routers/routes";
import { Button } from "../../ui/buttons/Buttons";
import { useCompany } from "../../features/company/hook/useComapny";
import { useAccess } from "../../hooks/useAccess"; // Asegúrate de importar correctamente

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
    const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});
    const [collapsed, setCollapsed] = useState(false);

    const theme = useTheme();
    const { data: company } = useCompany();
    
    // Obtener los permisos del usuario
    const { data: accessData } = useAccess();
    const userPermissions = accessData?.permissions.map(p => p.key) ?? [];

    // Filtrar las rutas basadas en los permisos
    const filteredRoutes = getFilteredRoutes(appRoutes, userPermissions);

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

    const getInitials = (name?: string) => {
        if (!name) return "";
        return name
            .split(/\s+/)
            .filter(Boolean)
            .map((word) => word[0])
            .join("")
            .toUpperCase();
    };

    const getLogoInitials = (name?: string): string => {
        if (!name) return "";
        const parts = name.trim().split(/\s+/);
        return parts
            .slice(0, 2)
            .map((p) => p[0].toUpperCase())
            .join("");
    };

    const name = company?.name;
    const initialsLogo = getLogoInitials(name);
    const initials = getInitials(name);
    const avatar = company?.logoUrl;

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
                        {avatar ? (
                            <img
                                src={avatar}
                                alt="Company logo"
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <span className="text-sm font-bold text-white">
                                {initialsLogo}
                            </span>
                        )}
                    </div>

                    {!collapsed && (
                        <span
                            className="text-xl font-bold"
                            style={{ color: theme.palette.text.primary }}
                        >
                            {initials}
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

            <div className="relative" style={{ height: "calc(100vh - 200px)" }}>
                {/* Navigation */}
                <nav
                    className="space-y-1.5 px-1 pt-1"
                    style={{
                        overflow: "auto",
                        height: "100%",
                        paddingBottom: "80px",
                    }}
                >
                    {/* Usar filteredRoutes en lugar de appRoutes */}
                    {filteredRoutes.map((item) => (
                        <div key={item.id} className="space-y-1 space-x-1 select-none">
                            <Button
                                variant={isItemActive(item) ? "default" : "ghost"}
                                className="w-full justify-between rounded-md px-3 py-2.5"
                                onClick={() =>
                                    item.children ? toggleSubmenu(item.id) : handleNavigation(item)
                                }
                                aria-expanded={item.children ? expandedMenus[item.id] : undefined}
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

                            {item.children && item.children.length > 0 && (
                                <div>
                                    {collapsed ? (
                                        expandedMenus[item.id] && (
                                            <div
                                                className="fixed left-full ml-2 w-56 rounded-lg border shadow-lg z-40 p-2 gap-2 flex flex-col right-1"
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
                                                            variant={activeNav === sub.id ? "default" : "ghost"}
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
                                            className={`ml-4 overflow-hidden flex flex-col gap-1 pl-2 pb-[4px] pr-2 transition-all duration-300 ease-in-out ${
                                                expandedMenus[item.id] ? "h-[auto]" : "max-h-0"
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

            {/* Footer buttons */}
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