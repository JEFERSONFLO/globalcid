import { MyLocation } from "@/features/location/types/mylocation";
import { DriverLocationData } from "../services/Driver.location.service";
import { useLocationDriverValid } from "./useLocationDriverValid";
import { useLocationMy } from "@/features/location/hooks/useLocationMy";

export function useValidLocation() {
    const {
        loading: loadingValid,
        error: errorValid,
        data,
        sendValidLocation,
    } = useLocationDriverValid();

    const {
        sendLocation,
        loading: loadingMy,
        error: errorMy,
    } = useLocationMy();

    /**
     * Primero actualiza la ubicación del usuario,
     * luego valida al driver pasando su id y ubicación.
     */
    const updateLocation = async (
        data: DriverLocationData,
        locationData: MyLocation
    ) => {
        console.log("updateLocation called with:", data, locationData);
        try {
            await sendLocation(locationData); // ✅ primero actualiza
            const result = await sendValidLocation(data); // ✅ luego valida
            return result;
        } catch (err) {
            throw err;
        }
    };

    return {
        loading: loadingMy || loadingValid,
        error: errorMy || errorValid,
        data,
        updateLocation,

    };
}
