import { useQuery } from "@tanstack/react-query";
import {
    getSessionHistory,
    SessionHistory,
} from "../service/sercurity.service";

export const useSessionHistory = () => {
    return useQuery<SessionHistory[]>({
        queryKey: ["sessionHistory"],
        queryFn: getSessionHistory,
        enabled: true,
        staleTime: 1000 * 60 * 5,
        retry: 1,
        refetchInterval: 1000 * 60 * 2,
    });
};
