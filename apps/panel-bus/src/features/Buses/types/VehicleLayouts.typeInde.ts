// types/VehicleLayouts.type.ts

import type { VehicleLayout } from "./Route.type";

export type VehicleLayoutType =
    | "auto"
    | "station-wagon"
    | "suv"
    | "minivan"
    | "van"
    | "pickup"
    | "camioneta"
    | "microbus";

export interface VehicleLayoutConfig {
    type: VehicleLayoutType;
    name: string;
    defaultRows: number;
    defaultColumns: { left: number; right: number };
    defaultSeats: number; // Cantidad de asientos por defecto
    minSeats: number; // Rango mínimo
    maxSeats: number; // Rango máximo
    hasAisle: boolean;
    layoutStyle: "van" | "compact";
    showRearSeats: boolean;
    description: string;
}

// Configuraciones predefinidas por tipo de vehículo
export const VEHICLE_LAYOUT_CONFIGS: Record<
    VehicleLayoutType,
    VehicleLayoutConfig
> = {
    auto: {
        type: "auto",
        name: "Automóvil",
        defaultRows: 2,
        defaultColumns: { left: 2, right: 2 },
        defaultSeats: 5,
        minSeats: 4,
        maxSeats: 5,
        hasAisle: false,
        layoutStyle: "compact",
        showRearSeats: true,
        description:
            "Automóvil con 2 filas: conductor, copiloto y 3 asientos traseros (central más angosto).",
    },

    "station-wagon": {
        type: "station-wagon",
        name: "Station Wagon",
        defaultRows: 2,
        defaultColumns: { left: 1, right: 2 },
        defaultSeats: 6,
        minSeats: 5,
        maxSeats: 7,
        hasAisle: false,
        layoutStyle: "compact",
        showRearSeats: true,
        description: "Station Wagon de 5-7 asientos",
    },
    suv: {
        type: "suv",
        name: "SUV",
        defaultRows: 3,
        defaultColumns: { left: 9, right: 9 },
        defaultSeats: 6,
        minSeats: 5,
        maxSeats: 7,
        hasAisle: false,
        layoutStyle: "compact",
        showRearSeats: false,
        description: "SUV de 5-7 asientos con tres filas",
    },
    minivan: {
        type: "minivan",
        name: "Minivan",
        defaultRows: 3,
        defaultColumns: { left: 9, right: 9 },
        defaultSeats: 7,
        minSeats: 7,
        maxSeats: 8,
        hasAisle: false,
        layoutStyle: "van",
        showRearSeats: false,
        description: "Minivan familiar de 7-8 asientos",
    },
    van: {
        type: "van",
        name: "Van",
        defaultRows: 4,
        defaultColumns: { left: 9, right: 9 },
        defaultSeats: 12,
        minSeats: 8,
        maxSeats: 15,
        hasAisle: false,
        layoutStyle: "van",
        showRearSeats: false,
        description: "Van de 8-15 asientos",
    },
    pickup: {
        type: "pickup",
        name: "Pickup",
        defaultRows: 2,
        defaultColumns: { left: 9, right: 9 },
        defaultSeats: 4,
        minSeats: 2,
        maxSeats: 5,
        hasAisle: false,
        layoutStyle: "compact",
        showRearSeats: false,
        description: "Pickup de 2-5 asientos con cabina doble",
    },
    camioneta: {
        type: "camioneta",
        name: "Camioneta",
        defaultRows: 3,
        defaultColumns: { left: 9, right: 9 },
        defaultSeats: 6,
        minSeats: 5,
        maxSeats: 7,
        hasAisle: false,
        layoutStyle: "van",
        showRearSeats: false,
        description: "Camioneta tipo van de 5-7 asientos",
    },
    microbus: {
        type: "microbus",
        name: "Microbús",
        defaultRows: 5,
        defaultColumns: { left: 9, right: 9 },
        defaultSeats: 20,
        minSeats: 16,
        maxSeats: 25,
        hasAisle: false,
        layoutStyle: "van",
        showRearSeats: false,
        description: "Microbús de 16-25 asientos",
    },
};

// Función helper para obtener la configuración según el tipo de vehículo
export const getLayoutConfig = (vehicleType: string): VehicleLayoutConfig => {
    return (
        VEHICLE_LAYOUT_CONFIGS[vehicleType as VehicleLayoutType] ||
        VEHICLE_LAYOUT_CONFIGS.auto
    );
};

// Función para sugerir configuración inicial basada en el tipo de vehículo
export const suggestLayoutConfig = (
    vehicleType: VehicleLayoutType
): Partial<VehicleLayout> => {
    const config = VEHICLE_LAYOUT_CONFIGS[vehicleType];

    return {
        rows: config.defaultRows,
        columns: config.defaultColumns,
        layoutType: vehicleType,
        showRearSeats: config.showRearSeats,
    };
};

// Helper para obtener el layout style desde el vehicleType
export const getLayoutStyle = (vehicleType: string): "van" | "compact" => {
    const config = getLayoutConfig(vehicleType);
    return config.layoutStyle;
};
