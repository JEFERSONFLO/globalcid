import { useCallback, useState } from "react";
import { RuntripInterface } from "../interfaces/Runtrip.Interface";
import { RunTripDriver } from "../services/Runtrip.service";


export const useRunTripDriver = () => {
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<any>(null);
    const [error, setError] = useState<any>(null);

    const runTrip = useCallback(async (tripData: RuntripInterface) => {
        setLoading(true);
        setError(null);
        try {
            const response = await RunTripDriver(tripData);
            setData(response);
            return response;
        } catch (err) {
            setError(err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { runTrip, loading, data, error };
};
