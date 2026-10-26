import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UserStats } from "../components/NotificationsWidget";
import {
    createQuickAccess,
    createTask,
    deleteQuickAccess,
    deleteTask,
    fetchCards,
    fetchChartsUsersCount,
    fetchDriversRecent,
    fetchDriversStatusChart,
    fetchQuickAccesses,
    fetchTasks,
    fetchUserTypesCount,
    toggleTaskStatus,
} from "../services/dashboard.service";
import type { DriverRecentResponse, DriversStatusChart, QuickAccess, QuickAccessCreateDto, Task } from "../types/types";
import type { DashboardResponse } from "../types/charts";

export const useCards = () => {
    return useQuery<any>({
        queryKey: ["cards"],
        queryFn: fetchCards,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};

export const useDriversRecent = () => {
    return useQuery<DriverRecentResponse[]>({
        queryKey: ["drivers-recent"],
        queryFn: fetchDriversRecent,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};

// export const useDriversStatusChart = () => {
export const useDriversStatusChart = () => {
    return useQuery<DriversStatusChart[]>({
        queryKey: ["drivers-status-chart"],
        queryFn: fetchDriversStatusChart,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};

export const useCreateTask = () => {
    const queryClient = useQueryClient();

    return useMutation<Task, Error, string>({
        mutationFn: (title) => createTask(title),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["tasks"] });
        },
    });
};

export const useDeleteTask = () => {
    const queryClient = useQueryClient();

    return useMutation<{ message: string }, Error, string>({
        mutationFn: (taskId) => deleteTask(taskId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["tasks"] });
        },
    });
};
export const useTasks = () => {
    return useQuery<Task[]>({
        queryKey: ["tasks"],
        queryFn: fetchTasks,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};

export const useToggleTaskStatus = () => {
    const queryClient = useQueryClient();

    return useMutation<Task, Error, { id: string; completed: boolean }>({
        mutationFn: ({ id, completed }) => toggleTaskStatus(id, completed),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["tasks"] });
        },
    });
};



export const useQuickAccesses = () =>
    useQuery<QuickAccess[]>({
        queryKey: ["quick-accesses"],
        queryFn: fetchQuickAccesses,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });

export const useCreateQuickAccess = () => {
    const qc = useQueryClient();
    return useMutation<QuickAccess, Error, QuickAccessCreateDto>({
        mutationFn: createQuickAccess,
        onSuccess: () => qc.invalidateQueries({ queryKey: ["quick-accesses"] }),
    });
};

export const useDeleteQuickAccess = () => {
    const qc = useQueryClient();
    return useMutation<{ message?: string }, Error, string>({
        mutationFn: deleteQuickAccess,
        onSuccess: () => qc.invalidateQueries({ queryKey: ["quick-accesses"] }),
    });
};


export const useUserTypesCount = () => {
    return useQuery<UserStats[]>({
        queryKey: ["user-types-count"],
        queryFn: fetchUserTypesCount,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
};


export const useChartUsersCount = () => {
    return useQuery<DashboardResponse>({
        queryKey: ["user-chart-count"],
        queryFn: fetchChartsUsersCount,
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });
}