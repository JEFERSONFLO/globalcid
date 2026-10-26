// lib/hooks/useDriverData.ts
import { getDriver } from '@/services/asyncStorageService';
import { useEffect, useState } from 'react';
import { DriverData, DriverFlag, DriverStatus } from '../types/driver';

const validStatuses: DriverStatus[] = ['Pending', 'Approved', 'Rejected'];

export function useDriverData(): DriverData {
    const [isDriver, setIsDriver] = useState<DriverFlag>(null);
    const [status, setStatus] = useState<DriverStatus | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDriverData = async () => {
            setLoading(true);
            try {
                const data = await getDriver();

                if (data) {
                    const driverFlag =
                        data.isDriver === 'true' || data.isDriver === 'false'
                            ? data.isDriver
                            : null;
                    setIsDriver(driverFlag);

                    const validStatus = validStatuses.includes(data.status as DriverStatus)
                        ? (data.status as DriverStatus)
                        : null;

                    setStatus(validStatus);
                } else {
                    setIsDriver(null);
                    setStatus(null);
                }
            } catch (error) {
                console.error('Error al obtener los datos del conductor:', error);
                setIsDriver(null);
                setStatus(null);
            } finally {
                setLoading(false);
            }
        };

        fetchDriverData();
    }, []);

    return { isDriver, status, loading };
}
