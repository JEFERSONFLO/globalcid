// types/VehicleLayouts.type.ts

import type { VehicleLayout } from "./Route.type";

export type VehicleLayoutType =
    | 'auto'
    | 'station-wagon'
    | 'suv'
    | 'minivan'
    | 'van'
    | 'microbus'
    | 'minibus'
    | 'bus'
    | 'coach';

export interface VehicleLayoutConfig {
    type: VehicleLayoutType;
    name: string;
    defaultRows: number;
    defaultColumns: { left: number; right: number };
    maxSeats: number;
    hasAisle: boolean; // Si tiene pasillo central
    layoutStyle: 'bus' | 'van' | 'compact';
    showRearSeats: boolean;
    description: string;
}

// Configuraciones predefinidas por tipo de vehículo
export const VEHICLE_LAYOUT_CONFIGS: Record<VehicleLayoutType, VehicleLayoutConfig> = {
    // Vehículos compactos (layout tipo auto)
    'auto': {
        type: 'auto',
        name: 'Automóvil',
        defaultRows: 2,
        defaultColumns: { left: 1, right: 1 },
        maxSeats: 5,
        hasAisle: false,
        layoutStyle: 'compact',
        showRearSeats: false,
        description: 'Sedán estándar de 5 asientos'
    },
    'station-wagon': {
        type: 'station-wagon',
        name: 'Station Wagon',
        defaultRows: 2,
        defaultColumns: { left: 1, right: 1 },
        maxSeats: 7,
        hasAisle: false,
        layoutStyle: 'compact',
        showRearSeats: true,
        description: 'Station Wagon con asientos traseros adicionales'
    },
    'suv': {
        type: 'suv',
        name: 'SUV',
        defaultRows: 3,
        defaultColumns: { left: 1, right: 1 },
        maxSeats: 7,
        hasAisle: false,
        layoutStyle: 'compact',
        showRearSeats: false,
        description: 'SUV de 7 asientos con tres filas'
    },

    // Vehículos medianos (layout tipo van)
    'minivan': {
        type: 'minivan',
        name: 'Minivan',
        defaultRows: 3,
        defaultColumns: { left: 1, right: 2 },
        maxSeats: 8,
        hasAisle: false,
        layoutStyle: 'van',
        showRearSeats: false,
        description: 'Minivan familiar con configuración 1+2'
    },
    'van': {
        type: 'van',
        name: 'Van',
        defaultRows: 4,
        defaultColumns: { left: 1, right: 2 },
        maxSeats: 12,
        hasAisle: false,
        layoutStyle: 'van',
        showRearSeats: false,
        description: 'Van con configuración 1+2'
    },
    'microbus': {
        type: 'microbus',
        name: 'Microbús',
        defaultRows: 5,
        defaultColumns: { left: 2, right: 2 },
        maxSeats: 15,
        hasAisle: false,
        layoutStyle: 'van',
        showRearSeats: false,
        description: 'Microbús compacto sin pasillo central'
    },

    // Vehículos grandes (layout tipo bus)
    'minibus': {
        type: 'minibus',
        name: 'Minibús',
        defaultRows: 7,
        defaultColumns: { left: 2, right: 2 },
        maxSeats: 28,
        hasAisle: true,
        layoutStyle: 'bus',
        showRearSeats: true,
        description: 'Minibús con pasillo central'
    },
    'bus': {
        type: 'bus',
        name: 'Bus',
        defaultRows: 11,
        defaultColumns: { left: 2, right: 2 },
        maxSeats: 50,
        hasAisle: true,
        layoutStyle: 'bus',
        showRearSeats: true,
        description: 'Bus estándar con pasillo central'
    },
    'coach': {
        type: 'coach',
        name: 'Ómnibus / Coach',
        defaultRows: 12,
        defaultColumns: { left: 2, right: 2 },
        maxSeats: 55,
        hasAisle: true,
        layoutStyle: 'bus',
        showRearSeats: true,
        description: 'Bus de lujo con asientos reclinables'
    }
};

// Función helper para obtener la configuración según el tipo de vehículo
export const getLayoutConfig = (vehicleType: string): VehicleLayoutConfig => {
    return VEHICLE_LAYOUT_CONFIGS[vehicleType as VehicleLayoutType] || VEHICLE_LAYOUT_CONFIGS.bus;
};

// Función para sugerir configuración inicial basada en el total de asientos
export const suggestLayoutConfig = (
    vehicleType: VehicleLayoutType,
    totalSeats: number
): Partial<VehicleLayout> => {
    const config = VEHICLE_LAYOUT_CONFIGS[vehicleType];

    // Calcular filas necesarias basado en asientos totales
    const seatsPerRow = config.defaultColumns.left + config.defaultColumns.right;
    const estimatedRows = Math.ceil((totalSeats - 1) / seatsPerRow); // -1 por el conductor

    return {
        rows: Math.min(estimatedRows, config.defaultRows),
        columns: config.defaultColumns,
        layoutType: vehicleType,
        showRearSeats: config.showRearSeats && totalSeats > seatsPerRow * estimatedRows,
    };
};

// Helper para obtener el layout style desde el vehicleType
export const getLayoutStyle = (vehicleType: string): 'bus' | 'van' | 'compact' => {
    const config = getLayoutConfig(vehicleType);
    return config.layoutStyle;
};