import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { disableEnable, fetchAdmins, updateAdmin } from "../services/admin.service";


export const useAdmins = (page: number, limit: number) => {
    return useQuery({
        queryKey: ["admins", page, limit],
        queryFn: () => fetchAdmins(page, limit),
        staleTime: 5 * 60 * 1000,
        retry: 2
    })
}

export const useDisableEnableAdmin = (setSnackbar?: any) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => disableEnable(id),

        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["admins"] });

            setSnackbar?.({
                open: true,
                message: data?.message ?? "Estado actualizado correctamente",
                severity: "success",
            });
        },

        onError: (error: any) => {
            setSnackbar?.({
                open: true,
                message: error?.message ?? "Error al actualizar",
                severity: "error",
            });
        },
    });
};

export const useUpdateAdmin = (setSnackbar?: any) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            data,
        }: {
            id: string;
            data: any;
        }) => updateAdmin(id, data),

        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["admins"] });

            setSnackbar?.({
                open: true,
                message: data?.message ?? "Usuario actualizado correctamente",
                severity: "success",
            });
        },

        onError: (error: any) => {
            setSnackbar?.({
                open: true,
                message: error?.message ?? "Error al actualizar usuario",
                severity: "error",
            });
        },
    });
};