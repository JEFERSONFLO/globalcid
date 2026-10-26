import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCompany, updateCompany, uploadCompanyAvatar, type CompanyResponse, type UpdateDto } from "../services/company.service";



export const useCompany = () => {
    return useQuery<CompanyResponse>({
        queryKey: ["company"],
        queryFn: fetchCompany,
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });
};
export const useUpdateCompany = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: UpdateDto) => updateCompany(data),

        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["company"] });
        },

        onError: (error) => {
            console.error("Error actualizando company:", error);
        },
    });
};

export const useUploadCompanyAvatar = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (file: File) => uploadCompanyAvatar(file),

        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["company"] });
        },

        onError: (error) => {
            console.error("Error subiendo avatar:", error);
        },
    });
};