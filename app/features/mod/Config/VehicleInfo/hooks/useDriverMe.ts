import { useQuery } from "@tanstack/react-query";
import { DriverMe } from "../services/drive.service";


export const useDriverMe = () => {
    return useQuery({
        queryKey: ["driverProfile"],
        queryFn: DriverMe,
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });
};
