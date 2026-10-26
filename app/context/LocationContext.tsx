/* import * as Location from 'expo-location';
import React, { createContext, useContext, useEffect, useState } from 'react';

type LocationContextType = {
    pickup: string;
    coords: { latitude: number; longitude: number } | null;
    loading: boolean;
};

const LocationContext = createContext<LocationContextType>({
    pickup: 'Obteniendo ubicación...',
    coords: null,
    loading: true
});

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [pickup, setPickup] = useState('Obteniendo ubicación...');
    const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        (async () => {
            try {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    setPickup('Permiso denegado');
                    return;
                }

                const location = await Location.getCurrentPositionAsync({});
                const { latitude, longitude } = location.coords;
                setCoords({ latitude, longitude });

                const address = await Location.reverseGeocodeAsync({ latitude, longitude });
                const formatted = address.length > 0
                    ? `${address[0].name ?? ''} ${address[0].street ?? ''}, ${address[0].district ?? address[0].city ?? ''}`.trim()
                    : 'Ubicación desconocida';

                setPickup(formatted);
            } catch (error) {
                console.error('Error obteniendo ubicación:', error);
                setPickup('Error obteniendo ubicación');
            } finally {
                setLoading(false); // ya terminó el intento
            }
        })();
    }, []);

    return (
        <LocationContext.Provider value={{ pickup, coords, loading }}>
            {children}
        </LocationContext.Provider>
    );
};

export const useUserLocation = () => useContext(LocationContext);
 */