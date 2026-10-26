import { checkSession } from "@/features/auth/service/authService";
import { useClearUserData } from "@/hooks/useClearUserData";
import { useQuery } from "@tanstack/react-query";
import { router, useSegments } from "expo-router";
import React, { createContext, useContext, useEffect, useRef } from "react";
import { ActivityIndicator, Button, StyleSheet, Text, View } from "react-native";

interface SessionContextProps {
    sessionValid: boolean;
    isLoading: boolean;
    isNetworkError: boolean;
    message?: string;
    user?: any;
    refetch: () => Promise<unknown>;
}

const SessionContext = createContext<SessionContextProps | undefined>(
    undefined
);

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ["session"],
        queryFn: checkSession,
        retry: false,
        refetchOnMount: "always",
    });
    const clearUserData = useClearUserData();
    const sessionValid = data?.valid ?? false;
    const segments = useSegments();
    const invalidHandled = useRef(false);
    const publicRoutes = new Set([
        "index",
        "login",
        "regiter",
        "register",
        "RecoverPassword",
        "validate-code",
        "reset-password",
    ]);
    const isPublicRoute = publicRoutes.has(segments[0] ?? "index");
    const isNetworkError = isError;

    useEffect(() => {
        const handleInvalidSession = async () => {
            if (isLoading) return;
            if (isNetworkError) return;
            if (sessionValid) {
                invalidHandled.current = false;
                return;
            }
            if (!sessionValid && !isPublicRoute && !invalidHandled.current) {
                invalidHandled.current = true;
                await clearUserData();
                router.replace("/login");
            }
        };

        handleInvalidSession();
    }, [clearUserData, isLoading, isNetworkError, isPublicRoute, sessionValid]);

    const value: SessionContextProps = {
        sessionValid,
        message: data?.message,
        user: data?.user,
        isLoading,
        isNetworkError,
        refetch: async () => refetch(),
    };

    if (!isPublicRoute && isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator />
            </View>
        );
    }

    if (!isPublicRoute && isNetworkError) {
        return (
            <SessionContext.Provider value={value}>
                <View style={styles.centered}>
                    <Text style={styles.message}>
                        No se pudo comprobar tu sesión. Revisa tu conexión.
                    </Text>
                    <Button title="Reintentar" onPress={() => void refetch()} />
                </View>
            </SessionContext.Provider>
        );
    }

    if (!isPublicRoute && !sessionValid) {
        return null;
    }

    return (
        <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
    );
};

export const useSession = () => {
    const context = useContext(SessionContext);
    if (!context)
        throw new Error("useSession debe usarse dentro de un <SessionProvider>");
    return context;
};

const styles = StyleSheet.create({
    centered: {
        alignItems: "center",
        flex: 1,
        justifyContent: "center",
        padding: 24,
    },
    message: {
        marginBottom: 16,
        textAlign: "center",
    },
});
