import { useQuery } from "@tanstack/react-query";
import { LayoutById, LayoutService } from "../services/layout.service";
import type { Layout } from "../types/layout.type";

export const useLayouts = () => {
    return useQuery({
        queryKey: ["layouts"],
        queryFn: () => LayoutService(),
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });
};
export const useLayoutById = (id: string) => {
    return useQuery<Layout>({
        queryKey: ["layout", id],
        queryFn: () => LayoutById(id),
        enabled: !!id,
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });
};