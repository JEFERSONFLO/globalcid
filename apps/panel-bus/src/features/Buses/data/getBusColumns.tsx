import { People as PeopleIcon } from "@mui/icons-material";
import { Box, Chip } from "@mui/material";
import {
    GridActionsCellItem,
    type GridColDef,
    type GridRowParams,
} from "@mui/x-data-grid";
import {
    CircleCheckBig,
    Edit,
    LayoutDashboard,
    Trash,
    TriangleAlert,
} from "lucide-react";
import type { Bus, StatusBus } from "../types/Bus.type";

const statusMap: Record<
    StatusBus,
    { label: string; color: "success" | "warning" | "error" }
> = {
    ACTIVE: { label: "Activo", color: "success" },
    INACTIVE: { label: "Inactivo", color: "error" },
    MAINTENANCE: { label: "Mantenimiento", color: "warning" },
};

export const getBusColumns = (
    handleViewDetails: (bus: Bus) => void,
    handleViewLayout: (bus: Bus) => void
): GridColDef<Bus>[] => [
        {
            field: "plate",
            headerName: "Placa",
            flex: 0.8,
            minWidth: 100,
            renderCell: (params) => (
                <Chip
                    label={params.value}
                    variant="outlined"
                    color="primary"
                    size="small"
                />
            ),
        },
        {
            field: "model",
            headerName: "Modelo",
            flex: 1,
            minWidth: 180,
        },
        {
            field: "seatsTotal",
            headerName: "Capacidad",
            width: 130,
            renderCell: (params) => (
                <Box sx={{ display: "flex", alignItems: "center" }}>
                    <PeopleIcon sx={{ mr: 1, fontSize: 16, color: "text.secondary" }} />
                    {params.value} pasajeros
                </Box>
            ),
        },
        {
            field: "status",
            headerName: "Estado",
            width: 140,
            renderCell: (params) => {
                const { label, color } = statusMap[params.value as StatusBus];
                return <Chip label={label} color={color} size="small" />;
            },
        },
        {
            field: "type",
            headerName: "Tipo",
            flex: 1,
            minWidth: 150,
        },
        {
            field: "route",
            headerName: "Ruta",
            width: 140,
            valueGetter: (_value, row) => row.route?.name || "Sin ruta",
            renderCell: (params) => (
                <Chip label={params.value} variant="outlined" size="small" />
            ),
        },
        {
            field: "actions",
            type: "actions",
            headerName: "Acciones",
            width: 120,
            // Sin endpoint para actualizar status: la mutacion existente es DELETE.
            getActions: (params: GridRowParams<Bus>) => [
                <GridActionsCellItem
                    icon={<LayoutDashboard size={18} color="blue" />}
                    label="Layout"

                    onClick={() => handleViewDetails(params.row)}
                    showInMenu
                />,
                <GridActionsCellItem
                    icon={<Edit size={18} color="blue" />}
                    label="Editar"
                    onClick={() => handleViewLayout(params.row)}
                    showInMenu
                />,

                <GridActionsCellItem
                    icon={<CircleCheckBig size={18} color="green" />}
                    label="Activar"
                    disabled
                    showInMenu
                />,
                <GridActionsCellItem
                    icon={<TriangleAlert size={18} color="yellow" />}
                    label="Mantenimiento"
                    disabled
                    showInMenu
                />,
                <GridActionsCellItem
                    icon={<Trash size={18} color="red" />}
                    label="Desactivar"
                    disabled
                    showInMenu
                />,
            ],
        },
    ];
