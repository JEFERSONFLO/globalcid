import { useQuery } from "@tanstack/react-query";
import { fetchCards } from "../services/dashboard.service";


export const useCards = () => {
    return useQuery<any>({
        queryKey: ["cards"],
        queryFn: fetchCards,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });

}