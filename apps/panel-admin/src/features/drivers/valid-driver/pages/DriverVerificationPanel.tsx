import {
    Avatar,
    Alert,
    Box,
    Button,
    Chip,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    Typography,
} from "@mui/material";
import { Visibility as ViewIcon } from "@mui/icons-material";
import { useState, useEffect, useMemo, type ReactNode } from "react";
import { useSearchParams } from "react-router";

import type { SnackbarState } from "../../../../components/types/SnackbarState";
import { FilterPanel } from "../../../../ui/filter/FilterTable";
import DataTable, { type HeaderItems } from "../../../../ui/Tables/DataTable";

import { useDriver } from "../hook/useDriver";
import type { Driver, DriverStatus } from "../types/driver.type";
import DriverDetailPanel from "./DriverDetailPanel";

const normalizeDriverStatus = (status: string | null): DriverStatus | null => {
    if (!status) return null;

    const statusMap: Record<string, DriverStatus> = {
        pending: "Pending",
        approved: "Approved",
        rejected: "Rejected",
    };

    return statusMap[status.toLowerCase()] ?? null;
};

const parsePositiveInteger = (value: string | null, fallback: number) => {
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const DriverVerificationPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    // Obtener parámetros de búsqueda de la URL
    const urlSearch = searchParams.get('search') || '';
    const urlStatus = normalizeDriverStatus(searchParams.get('status'));

    const [searchText, setSearchText] = useState(urlSearch);
    const [statusFilter, setStatusFilter] = useState<DriverStatus | null>(urlStatus);
    const [page, setPage] = useState(() => parsePositiveInteger(searchParams.get("page"), 1));
    const [limit, setLimit] = useState(() => parsePositiveInteger(searchParams.get("limit"), 10));
    const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
    const [, setSnackbar] = useState<SnackbarState>({
        open: false,
        message: "",
        severity: "success",
    });

    const filters = useMemo(
        () => ({
            page,
            limit,
            search: searchText || undefined,
            status: statusFilter ?? undefined,
        }),
        [limit, page, searchText, statusFilter],
    );
    const driversQuery = useDriver(filters);

    // Sincronizar parámetros de la URL cuando cambien los filtros
    useEffect(() => {
        const params = new URLSearchParams();

        if (searchText) {
            params.set('search', searchText);
        }

        if (statusFilter) {
            params.set('status', statusFilter);
        }
        params.set("page", String(page));
        params.set("limit", String(limit));

        setSearchParams(params);
    }, [limit, page, searchText, statusFilter, setSearchParams]);

    // Sincronizar estado local cuando cambien los parámetros de la URL
    useEffect(() => {
        setSearchText(urlSearch);
    }, [urlSearch]);

    useEffect(() => {
        setStatusFilter(urlStatus);
    }, [urlStatus]);

    const drivers = driversQuery.data?.data ?? [];

    const handleViewDetails = (driver: Driver) => {
        setSelectedDriver(driver);
    };

    const handleExportData = () => {
        setSnackbar({
            open: true,
            message: "Datos exportados correctamente",
            severity: "info",
        });
    };

    const headers = [
        {
            label: "",
            key: "avatar",
            render: (value: string, row: Driver) => (
                <Avatar src={value} alt={row.user.first_name} sx={{ width: 36, height: 36 }} />
            ),
        },
        {
            label: "Nombre",
            key: "alias",
        },
        {
            label: "Email",
            key: "user.account.email",
        },
        {
            label: "Rol",
            key: "id",
            render: () => "Conductor",
        },
        {
            label: "Estado",
            key: "status",
            render: (value: DriverStatus) => {
                const statusMap: Record<
                    DriverStatus,
                    { label: string; color: "success" | "warning" | "error" }
                > = {
                    Approved: { label: "Aprobado", color: "success" },
                    Pending: { label: "Pendiente", color: "warning" },
                    Rejected: { label: "Rechazado", color: "error" },
                };

                const status = statusMap[value] ?? {
                    label: value ?? "Desconocido",
                    color: "warning",
                };

                return <Chip label={status.label} color={status.color} size="small" />;
            },
        },
        {
            label: "Acciones",
            key: "id",
            render: (_: string, row: Driver) => (
                <IconButton onClick={() => handleViewDetails(row)} aria-label="Ver detalles">
                    <ViewIcon />
                </IconButton>
            ),
        },
    ] satisfies Array<{
        label: string;
        key: keyof Driver | "user.account.email";
        render?: (value: any, row: Driver) => ReactNode;
    }>;

    const headerLabel: HeaderItems[] = headers;

    return (
        <Container maxWidth="xl" sx={{ py: 3 }}>
            <Stack spacing={3}>
                <Box>
                    <Typography variant="h4" fontWeight="bold" gutterBottom>
                        Verificación de Conductores
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Revise y valide la documentación de los conductores pendientes
                    </Typography>
                </Box>

                <FilterPanel
                    searchText={searchText}
                    setSearchText={(value) => {
                        setSearchText(value);
                        setPage(1);
                    }}
                    searchLabel="Buscar conductor, email o placa"
                    filters={[
                        {
                            key: "status",
                            label: "Estado",
                            value: statusFilter,
                            onChange: (value) => {
                                setStatusFilter(normalizeDriverStatus(value));
                                setPage(1);
                            },
                            options: [
                                { label: "Pendiente", value: "Pending" },
                                { label: "Aprobado", value: "Approved" },
                                { label: "Rechazado", value: "Rejected" },
                            ],
                        },
                    ]}
                    handleExportData={handleExportData}
                    showExport
                />

                {driversQuery.isError && (
                    <Alert
                        severity="error"
                        action={
                            <Button
                                color="inherit"
                                size="small"
                                onClick={() => void driversQuery.refetch()}
                            >
                                Reintentar
                            </Button>
                        }
                    >
                        No se pudo cargar el listado de conductores. La página y los filtros
                        se conservaron.
                    </Alert>
                )}

                <DataTable
                    data={drivers}
                    meta={driversQuery.data?.meta}
                    page={page}
                    limit={limit}
                    onPageChange={setPage}
                    onLimitChange={(nextLimit) => {
                        setLimit(nextLimit);
                        setPage(1);
                    }}
                    isLoading={driversQuery.isPending}
                    headerLabel={headerLabel}
                    labelLoading="Cargando conductores..."
                />

                {/* Modal con detalles */}
                <Dialog
                    open={!!selectedDriver}
                    onClose={() => setSelectedDriver(null)}
                    maxWidth="lg"
                    fullWidth
                >
                    <DialogTitle>Detalles del Conductor</DialogTitle>
                    <DialogContent dividers>
                        {selectedDriver && <DriverDetailPanel driver={selectedDriver} />}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setSelectedDriver(null)}>Cerrar</Button>
                    </DialogActions>
                </Dialog>
            </Stack>
        </Container>
    );
};

export default DriverVerificationPage;
