import { useState, useCallback } from "react";
import { PickUpPassengerInterface } from "../interfaces/PickUpPassenger.interface";
import { PickUpPassengerService } from "../services/pickuppassenger.service";


export const usePickUpPassenger = () => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<any>(null);

    const execute = useCallback(async (payload: PickUpPassengerInterface) => {
        try {
            setLoading(true);
            setError(null);
            const response = await PickUpPassengerService(payload);
            setData(response);
            return response;
        } catch (err: any) {
            setError(err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);


    const refresh = useCallback(async () => {
        if (!data) return;
        try {
            setLoading(true);
            const response = await PickUpPassengerService(data);
            setData(response);
            return response;
        } catch (err: any) {
            setError(err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [data]);

    return {
        data,
        loading,
        error,
        execute,
        refresh,
    };
};
