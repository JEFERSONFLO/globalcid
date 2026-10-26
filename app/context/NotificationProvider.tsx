import ChatNotification from "@/components/TopNotification/ChatNotification";
import DriverNotification from "@/components/TopNotification/DriverNotification";
import SimpleNotification from "@/components/TopNotification/SimpleNotification";

import React, { createContext, useCallback, useContext, useState } from "react";
import { Animated, StyleSheet, TouchableOpacity } from "react-native";

// 🔥 Renombrado para evitar choque con el tipo global Notification
export type AppNotification =
    | { type: "simple"; title?: string; message: string }
    | { type: "chat"; avatarUrl?: string; senderName?: string; message: string; time?: string }
    | {
        type: "driver";
        driverName: string;
        driverAvatar?: string;
        car?: { brand: string; model: string; color: string; plate: string };
        eta?: string;
        message?: string;
    };

type ContextType = {
    showNotification: (n: AppNotification) => void;
};

const NotificationContext = createContext<ContextType>({
    showNotification: () => { },
});

export const useNotificationMeesage = () => useContext(NotificationContext);

export function NotificationProviderMessage({ children }: { children: React.ReactNode }) {
    const [notification, setNotification] = useState<AppNotification | null>(null);
    const [opacity] = useState(new Animated.Value(0));

    const showNotification = useCallback((n: AppNotification) => {
        setNotification(n);
        Animated.sequence([
            Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.delay(3000),
            Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start(() => setNotification(null));
    }, []);

    const renderContent = () => {
        if (!notification) return null;
        switch (notification.type) {
            case "simple":
                return <SimpleNotification title={notification.title} message={notification.message} />;
            case "chat":
                return (
                    <ChatNotification
                        avatarUrl={notification.avatarUrl}
                        senderName={notification.senderName}
                        message={notification.message}
                        time={notification.time}
                    />
                );
            case "driver":
                return (
                    <DriverNotification
                        driverName={notification.driverName}
                        driverAvatar={notification.driverAvatar}
                        car={notification.car}
                        eta={notification.eta}
                        message={notification.message}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <NotificationContext.Provider value={{ showNotification }}>
            {children}
            {notification && (
                <Animated.View style={[styles.container, { opacity }]}>
                    <TouchableOpacity activeOpacity={0.9} style={styles.content}>
                        {renderContent()}
                    </TouchableOpacity>
                </Animated.View>
            )}
        </NotificationContext.Provider>
    );
}

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        top: 50,
        left: 0,
        right: 0,
        alignItems: "center",
        zIndex: 1000,
    },
    content: {
        backgroundColor: "rgba(0,0,0,0.8)",
        padding: 12,
        borderRadius: 8,
        maxWidth: "90%",
    },
});
