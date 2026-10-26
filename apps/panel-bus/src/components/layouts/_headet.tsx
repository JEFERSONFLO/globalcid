import { Menu as MenuIcon } from "lucide-react";
import React from "react";
import { Button } from "../../ui/buttons/Buttons";
import { UserMenu } from "./UserMenu";
import NotificationCenter from "./NotificationsMenu";
import { useTheme } from "@mui/material/styles";
import { useMe } from "../../hooks/useUsersMe";

export interface HeaderProps {
    setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
    activeNav: string;
}

export function _Header({ setSidebarOpen, activeNav }: HeaderProps) {
    const theme = useTheme();
    const { data: user } = useMe()
    const name = user?.first_name || 'Sin Nombre'
    return (
        <header
            className="flex items-center justify-between px-6 py-4"
            style={{
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
                borderBottom: `1px solid ${theme.palette.divider}`,
            }}
        >
            <div className="flex items-center">
                <Button
                    variant="ghost"
                    size="sm"
                    className="mr-2 lg:hidden"
                    onClick={() => setSidebarOpen(true)}
                    style={{ color: theme.palette.text.primary }}
                >
                    <MenuIcon size={20} />
                </Button>
                <h1
                    className="text-xl font-semibold capitalize"
                    style={{ color: theme.palette.text.primary }}
                >
                    {activeNav}
                </h1>
            </div>

            <div className="flex items-center space-x-4">
                <span
                    className="font-medium hidden sm:block"
                    style={{ color: theme.palette.text.primary }}
                >
                    {name}
                </span>
                <NotificationCenter />
                <UserMenu data={user!} />
            </div>
        </header>
    );
}
