import {
    CheckCircle as ActiveIcon,
    Edit as EditIcon,
    RemoveCircle as InactiveIcon,
    Map as MapIcon,
} from "@mui/icons-material";
import { Chip, IconButton } from "@mui/material";
import { useState, type ReactNode } from "react";
import { FilterPanel } from "../../../../ui/filter/FilterTable";
import DataTable, { type HeaderItems } from "../../../../ui/Tables/DataTable";
import { useRoutesAll, useStatusRoute } from "../hook/useRoute";
import type { Route } from "../service/route.service";

import { EditRouteModal } from "./modals/edit.route.module";

interface ConfigRoutesProps {
    theme: any;
    showSnackbar: (message: string, severity: "success" | "error") => void;
}

const ConfigRoutes = ({ theme, showSnackbar }: ConfigRoutesProps) => {
    const statusRouteMutation = useStatusRoute();
    const [searchTerm, setSearchTerm] = useState("");
    const [originFilter, setOriginFilter] = useState("");
    const [destinationFilter, setDestinationFilter] = useState("");
    const [hasDriverFilter, setHasDriverFilter] = useState(false);

    const [tripModeFilter, setTripModeFilter] = useState<
        Route["tripMode"] | null
    >(null);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);
    const [openEdit, setOpenEdit] = useState(false);

    const {
        data: routes,
        refetch: refetchRoutes,
        isPending,
    } = useRoutesAll(page, limit, {
        search: searchTerm,
        origin: originFilter,
        destination: destinationFilter,
        tripMode: tripModeFilter ?? undefined,
        hasDriver: hasDriverFilter || undefined,
    });
    const [route, setRoute] = useState<Route>();
    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleLimitChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1);
    };
    const filteredRoutes = routes?.data ?? [];



    const handleToggleRouteStatus = (routeId: string, currentStatus: boolean) => {
        statusRouteMutation.mutate(
            {
                id: routeId,
                data: { active: !currentStatus },
            },
            {
                onSuccess: () => {
                    showSnackbar("Estado de ruta actualizado", "success");
                    refetchRoutes();
                },
                onError: () => {
                    showSnackbar("Error al actualizar el estado de la ruta", "error");
                },
            },
        );
    };

    const handleOpenInMaps = (row: any) => {
        if (
            !row.originLat ||
            !row.originLng ||
            !row.destinationLat ||
            !row.destinationLng
        ) {
            return;
        }

        const url = `https://www.google.com/maps/dir/${row.originLat},${row.originLng}/${row.destinationLat},${row.destinationLng}`;

        window.open(url, "_blank", "noopener,noreferrer");
    };
    const tripModeLabels: Record<Route["tripMode"], string> = {
        RESERVED: "Solo reservas",
        QUICK: "Viaje inmediato",
        BOTH: "Reservas e inmediato",
    };

    const handleEditModal = (route: Route) => {
        if (route) {
            setRoute(route);
            setOpenEdit(true);
        }
    };

    const data = [
        {
            label: "Nombre",
            key: "name",
        },
        {
            label: "Origen",
            key: "origin",
        },
        {
            label: "Destino",
            key: "destination",
        },
        {
            label: "Conductores",
            key: "_count",
            render: (count: Route["_count"]) => count.driverLinks,
        },
        {
            label: "Costo/Asiento",
            key: "costPerSeat",
            render: (_, row) => (
                <>
                    <Chip
                        label={`$ ${row.costPerSeat.toFixed(2)}`}
                        size="small"
                        color="primary"
                        variant="outlined"
                    />
                </>
            ),
        },
        {
            label: "Coordenadas",
            key: "id",
            render: (_, row) => (
                <div className="flex flex-col gap-1">
                    <span
                        className="text-xs"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Origen: {row.originLat?.toFixed(4) || "N/A"},{" "}
                        {row.originLng?.toFixed(4) || "N/A"}
                    </span>
                    <span
                        className="text-xs"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        Destino: {row.destinationLat?.toFixed(4) || "N/A"},{" "}
                        {row.destinationLng?.toFixed(4) || "N/A"}
                    </span>
                </div>
            ),
        },
        {
            label: "Disponibilidad",
            key: "id",
            render: (_, row) => (
                <div className="flex flex-col gap-1">
                    <span
                        className="text-xs"
                        style={{ color: theme.palette.text.secondary }}
                    >
                        {tripModeLabels[row.allowBoth ? "BOTH" : row.tripMode]}
                    </span>
                </div>
            ),
        },
        {
            label: "Estado",
            key: "active",
            render: (_, row) => (
                <Chip
                    label={row.active ? "Activa" : "Inactiva"}
                    size="small"
                    color={row.active ? "success" : "default"}
                />
            ),
        },
        {
            label: "Acciones",
            key: "id",
            render: (_, row) => (
                <div className="flex justify-center gap-2">
                    <IconButton
                        size="small"
                        onClick={() => handleEditModal(row)}
                        color="primary"
                        className="cursor-pointer"
                    >
                        <EditIcon />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={() => handleToggleRouteStatus(row.id, row.active)}
                        color={row.active ? "warning" : "success"}
                        disabled={statusRouteMutation.isPending}
                        className="cursor-pointer"
                    >
                        {row.active ? <InactiveIcon /> : <ActiveIcon />}
                    </IconButton>
                    <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleOpenInMaps(row)}
                        disabled={
                            !row.originLat ||
                            !row.originLng ||
                            !row.destinationLat ||
                            !row.destinationLng
                        }
                    >
                        <MapIcon />
                    </IconButton>
                </div>
            ),
        },
    ] satisfies Array<{
        label: string;
        key: keyof Route | "terminal.name";
        render?: (value: any, row: Route) => ReactNode;
    }>;

    const headers: HeaderItems[] = data;

    return (
        <>
            {" "}
            <EditRouteModal
                route={route!}
                open={openEdit}
                onClose={() => setOpenEdit(false)}
                showSnackbar={showSnackbar}
            />
            <div className="space-y-6">
                <FilterPanel
                    searchText={searchTerm}
                    setSearchText={(value) => { setSearchTerm(value); setPage(1); }}
                    showSearch
                    searchLabel="Buscar por nombre, origen o destino"
                    extraActions={
                        <div className="flex flex-wrap gap-3">
                            <input
                                type="search"
                                aria-label="Filtrar por origen"
                                placeholder="Origen"
                                value={originFilter}
                                onChange={(event) => { setOriginFilter(event.target.value); setPage(1); }}
                                className="w-40 rounded-lg border px-3 py-2 text-sm outline-none"
                                style={{ backgroundColor: theme.palette.background.default, color: theme.palette.text.primary, borderColor: theme.palette.divider }}
                            />
                            <input
                                type="search"
                                aria-label="Filtrar por destino"
                                placeholder="Destino"
                                value={destinationFilter}
                                onChange={(event) => { setDestinationFilter(event.target.value); setPage(1); }}
                                className="w-40 rounded-lg border px-3 py-2 text-sm outline-none"
                                style={{ backgroundColor: theme.palette.background.default, color: theme.palette.text.primary, borderColor: theme.palette.divider }}
                            />
                        </div>
                    }
                    filters={[
                        {
                            key: "tripMode",
                            label: "Disponibilidad",
                            value: tripModeFilter,
                            onChange: (value) => {
                                setTripModeFilter(value as Route["tripMode"] | null);
                                setPage(1);
                            },
                            options: [
                                {
                                    label: "Solo reservas",
                                    value: "RESERVED",
                                },
                                {
                                    label: "Viaje inmediato",
                                    value: "QUICK",
                                },
                                {
                                    label: "Reservas e inmediato",
                                    value: "BOTH",
                                },
                            ],
                        },
                        {
                            key: "hasDriver",
                            label: "Conductores",
                            value: hasDriverFilter ? true : null,
                            onChange: (value) => {
                                setHasDriverFilter(value === true);
                                setPage(1);
                            },
                            options: [{ label: "Con conductor asignado", value: true }],
                        },
                    ]}
                />
                <div
                    className="rounded-xl shadow-sm border overflow-hidden"
                    style={{
                        backgroundColor: theme.palette.background.paper,
                        borderColor: theme.palette.divider,
                    }}
                >
                    <DataTable
                        data={filteredRoutes}
                        isLoading={isPending}
                        headerLabel={headers}
                        labelLoading="carando items..."
                        meta={routes?.meta}
                        page={page}
                        limit={limit}
                        onPageChange={handlePageChange}
                        onLimitChange={handleLimitChange}
                    />
                </div>
            </div>
        </>
    );
};

export default ConfigRoutes;
