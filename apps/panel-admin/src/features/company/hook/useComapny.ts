import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCompany, updateAvatar, updateCompany, type CompanyResponse, type CompanyUpdate } from "../services/company.service";


export const useCompany = () => {
    return useQuery<CompanyResponse>({
        queryKey: ["companyMy"],
        queryFn: fetchCompany,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};

export const useUpdateCompany = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CompanyUpdate) => updateCompany(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["companyMy"] });
        },
        onError: (error) => {
            console.error("Error updating company:", error);
        },
    });
};

export const useUpdateAvatar = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (formData: FormData) => updateAvatar(formData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["companyMy"] });
        },
        onError: (error) => {
            console.error("Error updating avatar:", error);
        },
    });
};
