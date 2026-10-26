import { useQuery } from "@tanstack/react-query";
import { RatingsService, type TripResponseItem } from "../services/ratings.service";

export const useRatings = () => {
    return useQuery<TripResponseItem[]>({
        queryKey: ["ratings"],
        queryFn: RatingsService,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};
