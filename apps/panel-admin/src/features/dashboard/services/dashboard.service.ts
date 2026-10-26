import { api } from "../../../services/axiosInstance";
import type { UserStats } from "../components/NotificationsWidget";
import type { DashboardResponse } from "../types/charts";
import type {
    DriverRecentResponse,
    DriversStatusChart,
    QuickAccess,
    QuickAccessCreateDto,
    Task,
} from "../types/types";

export const fetchCards = async () => {
    try {
        const response = await api.get("dashboard/admin/cards/data");
        console.log("Cards data:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error fetching all users:", error);
        throw error;
    }
};

export const fetchDriversRecent = async (): Promise<DriverRecentResponse[]> => {
    try {
        const response = await api.get("admin/driver/recent");
        return response.data;
    } catch (error) {
        console.error("Error fetching recent drivers:", error);
        throw error;
    }
};
/* http://localhost:3002/admin/driver/status/chart */
export const fetchDriversStatusChart = async (): Promise<
    DriversStatusChart[]
> => {
    try {
        const response = await api.get("admin/driver/status/chart");
        return response.data;
    } catch (error) {
        console.error("Error fetching drivers status chart:", error);
        throw error;
    }
};



export const createTask = async (title: string): Promise<Task> => {
    try {
        const response = await api.post("admin/task", { title });
        return response.data;
    } catch (error) {
        console.error("Error creating task:", error);
        throw error;
    }
};

export const deleteTask = async (
    taskId: string
): Promise<{ message: string }> => {
    try {
        const response = await api.delete(`admin/task/${taskId}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting task:", error);
        throw error;
    }
};
export const fetchTasks = async (): Promise<Task[]> => {
    try {
        const response = await api.get("admin/task/all");
        return response.data;
    } catch (error) {
        console.error("Error fetching tasks:", error);
        throw error;
    }
};

export const toggleTaskStatus = async (
    taskId: string,
    completed: boolean
): Promise<Task> => {
    try {
        const response = await api.patch(`admin/task/${taskId}`, { completed });
        return response.data;
    } catch (error) {
        console.error("Error toggling task status:", error);
        throw error;
    }
};

/* Servicios */
export const fetchQuickAccesses = async (): Promise<QuickAccess[]> => {
    try {
        const { data } = await api.get<QuickAccess[]>("admin/quick-access/all");
        return data;
    } catch (error) {
        console.error("Error fetching quick accesses:", error);
        throw error;
    }
};

export const createQuickAccess = async (
    payload: QuickAccessCreateDto
): Promise<QuickAccess> => {
    try {
        const { data } = await api.post<QuickAccess>("admin/quick-access", payload);
        return data;
    } catch (error) {
        console.error("Error creating quick access:", error);
        throw error;
    }
};

export const deleteQuickAccess = async (
    id: string
): Promise<{ message?: string }> => {
    try {
        const { data } = await api.delete<{ message?: string }>(
            `admin/quick-access/${id}`
        );
        return data;
    } catch (error) {
        console.error("Error deleting quick access:", error);
        throw error;
    }
};


export const fetchUserTypesCount =
    async (): Promise<UserStats[]> => {
        try {
            const response = await api.get("admin/users/count/type/all");
            return response.data;
        } catch (error) {
            console.error("Error fetching user types count:", error);
            throw error;
        }
    };

/* http://localhost:3002/admin/charts/users/count */
export const fetchChartsUsersCount = async (): Promise<DashboardResponse> => {
    try {
        const response = await api.get("admin/charts/users/count");
        return response.data;
    }
    catch (error) {
        console.error("Error fetching charts users count:", error);
        throw error;
    }
};
