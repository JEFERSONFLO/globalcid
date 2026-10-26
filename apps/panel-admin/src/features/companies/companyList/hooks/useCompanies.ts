import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { listCompanies, toggleStatus, type Companie } from "../services/companies.service"

export const useListCompanies = () => {
    return useQuery<Companie[]>({
        queryKey: ["companies"],
        queryFn: listCompanies,
        staleTime: 5 * 60 * 1000,
        retry: 2
    })
}
export const useToggleStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => toggleStatus(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["companies"] });
        },
        onError: (error) => {
            console.error("Error al cambiar estado:", error);
        }
    });
};