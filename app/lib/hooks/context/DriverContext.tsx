// context/DriverContext.tsx
import { DriverData } from '@/lib/types/driver';
import React, { createContext, useContext, ReactNode } from 'react';
import { useDriverData } from '../useDriverData';

const DriverContext = createContext<DriverData | undefined>(undefined);

export const DriverProvider = ({ children }: { children: ReactNode }) => {
    const { isDriver, status, loading } = useDriverData();

    return (
        <DriverContext.Provider value={{ isDriver, status, loading }}>
            {children}
        </DriverContext.Provider>
    );
};

export const useDriver = (): DriverData => {
    const context = useContext(DriverContext);
    if (!context) {
        throw new Error('useDriver debe usarse dentro de DriverProvider');
    }
    return context;
};
