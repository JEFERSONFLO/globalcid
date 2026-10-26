// hooks/useRating.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RatingDto, ratingPatch } from "../service/rating.service";

export const useRating = () => {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (data: RatingDto) => ratingPatch(data),
        onSuccess: () => {
            // Refresca la lista de viajes históricos
            queryClient.invalidateQueries({ queryKey: ["history-my-trips"] });
        },
    });

    return {
        sendRating: mutation.mutateAsync,
        loading: mutation.isPending,
        error: mutation.error ? (mutation.error as any).message : null,
        success: mutation.isSuccess,
    };
};
