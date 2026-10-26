import { useQuery } from "@tanstack/react-query";
import { StatusValidDriver, validStatusDriver } from "../service/statusDriver.service";


/**
 * Hook para obtener el estado del conductor
 */
export const useValidStatusDriver = () => {
    return useQuery<StatusValidDriver, Error>({
        queryKey: ["validStatusDriver"],
        queryFn: validStatusDriver,
        enabled: false,
        staleTime: 5 * 60 * 1000,
        retry: 1,
    });
};
