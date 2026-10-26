import { getRoutes, TripMode } from "@/features/routes/services/routes.service";
import { useQuery } from "@tanstack/react-query";

export const useRoutes = (type: TripMode) => {
    return useQuery({
        queryKey: ["routes", type],
        queryFn: ({ queryKey }) => {
            const [, tripMode] = queryKey as [string, TripMode];
            return getRoutes(tripMode);
        },
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });
};
