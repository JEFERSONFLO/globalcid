import { useQuery } from "@tanstack/react-query";
import { LayoutService } from "../services/layouts.service";

export const useLayouts = (type?: string) => {
    return useQuery({
        queryKey: ["layoutsvg", type],
        queryFn: () => LayoutService(type),
        staleTime: 1000 * 60 * 5,
        retry: 1,
        refetchInterval: 1000 * 60 * 2,
        refetchIntervalInBackground: true,
    });
};