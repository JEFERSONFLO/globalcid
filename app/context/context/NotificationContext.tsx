// context/NotificationContext.tsx
import TopNotification from "@/components/TopNotification/TopNotification";
import React, { createContext, useContext, useState } from "react";


type Notification = {
    title?: string;
    message: string;
    isChatMessage?: boolean;
    isDriverMessage?: boolean;
    avatarUrl?: string;
    senderName?: string;
    time?: string;
    driverName?: string;
    driverAvatar?: string;
    car?: {
        brand: string;
        model: string;
        color: string;
        plate: string;
    };
    eta?: string;
};

const NotificationContext = createContext<{
    showNotification: (n: Notification) => void;
    hideNotification: () => void;
} | null>(null);

export const useNotification = () => {
    const ctx = useContext(NotificationContext);
    if (!ctx) throw new Error("useNotification debe usarse dentro de NotificationProvider");
    return ctx;
};

export function NotificationProvider({ children }: { children: React.ReactNode }) {
    const [notification, setNotification] = useState<Notification | null>(null);

    const showNotification = (n: Notification) => setNotification(n);
    const hideNotification = () => setNotification(null);

    return (
        <NotificationContext.Provider value={{ showNotification, hideNotification }}>
            {children}
            {notification && (
                <TopNotification
                    {...notification}
                    onClose={hideNotification}
                />
            )}
        </NotificationContext.Provider>
    );
}
