// ProvidersResetBoundary.tsx
import React, { createContext, useContext, useState } from "react";
import { View } from "react-native";

const ProvidersResetContext = createContext<{ reset: () => void } | null>(null);

export const useProvidersReset = () => {
    const ctx = useContext(ProvidersResetContext);
    if (!ctx) throw new Error("useProvidersReset debe usarse dentro de ProvidersResetBoundary");
    return ctx.reset;
};

export function ProvidersResetBoundary({ children }: { children: React.ReactNode }) {
    const [key, setKey] = useState(0);
    const reset = () => setKey(k => k + 1);

    return (
        <ProvidersResetContext.Provider value={{ reset }}>
            <View key={key} style={{ flex: 1 }}>
                {children}
            </View>
        </ProvidersResetContext.Provider>
    );
}
