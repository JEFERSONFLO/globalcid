import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createDriver, deleteDriver, fetchAllDrivers, updateDriver } from "../services/driver.service"
import type { CreateDriver, DriverResponse, UpdateDriver } from "../types/drivet.type"

export const useDrivers = () => {
    return useQuery<DriverResponse[]>({
        queryKey: ["driverschofer"],
        queryFn: fetchAllDrivers,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    })
}

export const useCreateDriver = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (data: CreateDriver) => createDriver(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["driverschofer"] })
        },
    })
}

export const useUpdateDriver = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateDriver }) =>
            updateDriver(data, id),

        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["driverschofer"] })
        },
    })
}
export const useDeleteDriver = (setSnackbar?: any) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => deleteDriver(id),

        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["driverschofer"] });

            setSnackbar?.({
                open: true,
                message: data?.message ?? "Chofer eliminado correctamente",
                severity: "success",
            });
        },

        onError: (error: any) => {
            setSnackbar?.({
                open: true,
                message: error?.message ?? "Error al eliminar chofer",
                severity: "error",
            });
        },
    });
};