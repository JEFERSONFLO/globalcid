// context/LocationProvider.tsx
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { LocationResponse } from "../types/response.type";
import { LocationMy } from "../services/locationService";
import { LocationDto } from "../types/location.type";

interface LocationContextType {
    data: LocationResponse | null;
    loading: boolean;
    errorMessage: string;
}

const LocationContext = createContext<LocationContextType>({
    data: null,
    loading: false,
    errorMessage: "",
});

interface LocationProviderProps {
    children: ReactNode;
    dataLocation: LocationDto;
}

export const LocationProvider = ({ children, dataLocation }: LocationProviderProps) => {
    const [data, setData] = useState<LocationResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [errorMessage, setErrorMessage] = useState<string>("");

    const fetchLocationMy = async () => {
        setLoading(true);
        try {
            const data = await LocationMy(dataLocation);
            setData(data);
        } catch (error: any) {
            setErrorMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLocationMy();
    }, []);

    return (
        <LocationContext.Provider value={{ data, loading, errorMessage }
        }>
            {children}
        </LocationContext.Provider>
    );
};

export const useLocationContext = () => useContext(LocationContext);
