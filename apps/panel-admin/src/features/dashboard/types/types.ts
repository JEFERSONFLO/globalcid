

import type { DriverStatus } from "../../drivers/valid-driver/types/driver.type";


export interface DriverRecentResponse {
    id: string;
    alias: string;
    avatar: string;
    status: DriverStatus;
}

export interface DriversStatusChart {
    status: DriverStatus;
    count: number;
}

export interface QuickAccess {
    id: string;
    key: string;
    label: string;
    icon?: string | null;
    path: string;
    description?: string | null;
    order?: number | null;
    accountId: string;
    createdAt: string;
    updatedAt: string;
}

export type QuickAccessCreateDto = {
    key: string;
    label: string;
    icon?: string;
    path: string;
    description?: string;
    order?: number;
};
export interface Task {
    id: string;
    title: string;
    completed: boolean;
    createdAt: string;
    updatedAt: string;
}