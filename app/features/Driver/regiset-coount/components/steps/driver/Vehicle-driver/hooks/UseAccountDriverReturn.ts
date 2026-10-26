import { useState } from "react";
import { AccountDriver } from "../services/Vehicle.service";
import { VehicleDto } from "../types/Vehicle.Dto";

export function useAccountDriver() {
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const submitVehicle = async (vehicle: VehicleDto) => {
        setIsLoading(true);
        setIsSuccess(false);
        setError(null);

        try {
            const result = await AccountDriver(vehicle); // este sí trae response.data
            setIsSuccess(true);
            return result; // lo devuelves directo al handleSubmit
        } catch (err: any) {
            setError(err.message || "Error al enviar los datos del vehículo");
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return { submitVehicle, isLoading, isSuccess, error };
}
