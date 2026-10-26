import type { ComponentType, ReactNode } from "react";


export type ConfigStatus = "active" | "warning" | "error" | "inactive";

export interface ConfigItem {
    key: string;
    title: string;
    description: string;
    detail?: string;
    status?: ConfigStatus;
    icon: ReactNode;
    component?: ComponentType<any>; // Componente React opcional
}

export interface ConfigGroup {
    header: string;
    icon: ReactNode;
    items: ConfigItem[];
}
