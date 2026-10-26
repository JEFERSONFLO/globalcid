import { useTheme } from "@mui/material";
import { CheckCircle, Edit, Map, Plus, XCircle } from "lucide-react";
import React, { useMemo, useState, type ReactNode } from "react";
import ConfirmModal from "../../../../ui/alerts/confirm.alert.component";
import { FilterPanel } from "../../../../ui/filter/FilterTable";
import { HeaderSection } from "../../../../ui/HeaderSection";
import {
    SnackbarUI,
    type SnackbarUIProps,
} from "../../../../ui/Snack/Snackbar";
import DataTable, { type HeaderItems } from "../../../../ui/Tables/DataTable";
import { formatDate } from "../../../../utils/formatDate";
import { convertTime } from "../../../../utils/times";
import {
    useBusAvailable,
    useCreateAvailable,
    useDeleteAvailable,
    useUpdateAvailable,
} from "../hook/useAvailable";
import type {
    BusAvailability,
    CreateAvailable,
    UpdateAvailables,
} from "../interfaces/Available.interface";
import AcctionsModal from "../modals/Acctions.modal";
import { buildAvailabilityPayload } from "../utils/availabilitySchedule";
import AddModal from "../modals/add.modal";

const BusAvailable: React.FC = () => {
    const theme = useTheme();
    const [open, setOpen] = useState(false);
    const [openAddModal, setOpenAddModal] = useState(false)
    const [editing, setEditing] = useState<BusAvailability | null>(null);
    const [form, setForm] = useState<CreateAvailable>({
        busId: "",
        startDate: "",
        endDate: "",
        departureTime: "",
        durationMinutes: "", routeId: "",
        arrivalTime: "",
        price: 0,
        departureTerminalId: "",
        arrivalTerminalId: "",
    });

    const [searchText, setSearchText] = useState("");
    const { mutate: deleteAvailableMutation, isPending } = useDeleteAvailable();
    const [id, setId] = useState<string>();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(100000000);
    const [snackbar, setSnackbar] = useState<SnackbarUIProps>({
        open: false,
        message: "",
        severity: "info",
        autoHideDuration: 1000,
        onClose: () => { },
        anchorOrigin: {
            vertical: "top",
            horizontal: "right",
        },
    });
    const { data: busAvailable, isLoading } = useBusAvailable(page, limit);
    const createAvailableMutation = useCreateAvailable();
    const updateAvailableMutation = useUpdateAvailable();
    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const handleLimitChange = (newLimit: number) => {
        setLimit(newLimit);
        setPage(1);
    };

    const filteredData = useMemo(() => {
        const text = searchText.toLowerCase();
        return busAvailable?.data.filter(
            (r) =>
                r.departureTerminal.name.toLowerCase().includes(text) ||
                r.arrivalTerminal.name.toLowerCase().includes(text) ||
                r.bus.name.toLowerCase().includes(text),
        );
    }, [busAvailable, searchText]);

    const handleOpen = (item?: BusAvailability) => {
        if (item) {
            setEditing(item);
            setForm({
                busId: item.bus.id,
                startDate: item.startDate,
                endDate: item.endDate, routeId: "",
                departureTime: item.departureTime,
                durationMinutes: item.durationMinutes,
                arrivalTime: item.arrivalTime,
                // Prisma Decimal se serializa como string; el DTO exige number.
                price: Number(item.price),
                departureTerminalId: item.departureTerminal.id,
                arrivalTerminalId: item.arrivalTerminal.id,
            });
        } else {
            setEditing(null);
            setForm({
                busId: "",
                startDate: "",
                endDate: "", routeId: "",
                departureTime: "",
                durationMinutes: "",
                arrivalTime: "",
                price: 0,
                departureTerminalId: "",
                arrivalTerminalId: "",
            });
        }
        setOpen(true);
    };

    const handleClose = () => setOpen(false);

    const handleSelectChange = (name: keyof CreateAvailable, value: string) => {
        setForm((prev) => ({ ...prev, [name]: name === "price" ? Number(value) : value }));
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value === "" ? "" : Number(value),
        }));
    };

    const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSave = () => {
        const dataToSend = buildAvailabilityPayload(form);
        if (!dataToSend || !dataToSend.busId ||
            !dataToSend.departureTerminalId || !dataToSend.arrivalTerminalId ||
            dataToSend.departureTerminalId === dataToSend.arrivalTerminalId ||
            !Number.isFinite(dataToSend.price) || dataToSend.price <= 0) return;

        if (editing) {
            // La ruta no se edita en este formulario. Nunca enviar routeId: "",
            // que desvincularía o invalidaría la ruta asignada a la salida.
            const { routeId: _routeId, ...updateData } = dataToSend;
            updateAvailableMutation.mutate(
                {
                    id: editing.id,
                    data: updateData as UpdateAvailables,
                },
                {
                    onSuccess: () => {
                        handleClose();
                        setEditing(null);
                        setForm({
                            busId: "",
                            startDate: "",
                            endDate: "", routeId: "",
                            departureTime: "",
                            durationMinutes: "",
                            arrivalTime: "",
                            price: 0,
                            departureTerminalId: "",
                            arrivalTerminalId: "",
                        });
                    },
                    onError: (err) => {
                        console.error("Error al actualizar disponibilidad:", err);
                        const response = (err as {
                            response?: { data?: { message?: string | string[] } };
                        }).response;
                        const serverMessage = response?.data?.message;
                        const message = Array.isArray(serverMessage)
                            ? serverMessage.join(". ")
                            : serverMessage || "No se pudo actualizar la disponibilidad";
                        setSnackbar({
                            open: true,
                            message,
                            severity: "error",
                            autoHideDuration: 6000,
                            anchorOrigin: { vertical: "top", horizontal: "right" },
                            onClose: () => setSnackbar((prev) => ({ ...prev, open: false })),
                        });
                    },
                },
            );
        } else {
            createAvailableMutation.mutate(dataToSend, {
                onSuccess: () => {
                    handleClose();
                    setForm({
                        busId: "",
                        startDate: "",
                        endDate: "", routeId: "",
                        departureTime: "",
                        durationMinutes: "",
                        arrivalTime: "",
                        price: 0,
                        departureTerminalId: "",
                        arrivalTerminalId: "",
                    });
                },
                onError: (err) => {
                    console.error("Error al crear disponibilidad:", err);
                },
            });
        }
    };
    const [selectedAvailable, setSelectedAvailable] =
        useState<BusAvailability | null>(null);
    const handleConfirmDelete = (item: BusAvailability) => {
        setSelectedAvailable(item);
        setId(id);
        setShowConfirmModal(true);
    };
    const handleDelete = () => {
        if (!selectedAvailable) return;

        deleteAvailableMutation(selectedAvailable.id, {
            onSuccess: (data) => {
                setShowConfirmModal(false);
                setSelectedAvailable(null);

                setSnackbar({
                    open: true,
                    message: data?.message ?? "Disponibilidad actualizada correctamente",
                    severity: "success",
                    autoHideDuration: 6000,
                    anchorOrigin: {
                        vertical: "top",
                        horizontal: "right",
                    },
                    onClose: () => {
                        setSnackbar((prev) => ({ ...prev, open: false }));
                    },
                });
            },
            onError: (error: any) => {
                setShowConfirmModal(false);
                setSelectedAvailable(null);

                setSnackbar({
                    open: true,
                    message: error?.message ?? "Error al actualizar disponibilidad",
                    severity: "error",
                    autoHideDuration: 6000,
                    anchorOrigin: {
                        vertical: "top",
                        horizontal: "right",
                    },
                    onClose: () => {
                        setSnackbar((prev) => ({ ...prev, open: false }));
                    },
                });
            },
        });
    };
    const data = [
        {
            label: "Fecha y Hora",
            key: "startDate",
            render: (_, row) => (
                <div className="">{formatDate(row.startDate, "datetime")}</div>
            ),
        },
        {
            label: "Ruta",
            key: "ruta.name",
        },
        {
            label: "Bus",
            key: "bus.name",
        },
        {
            label: "Duración",
            key: "durationMinutes",
            render: (_, row) => (
                <div>{convertTime(row.durationMinutes, "toText")}</div>
            ),
        },
        {
            label: "Costo (S/)",
            key: "price",
            render: (_, row) => (
                <div className="flex items-center gap-2"> S/ {row.price}</div>
            ),
        },
        {
            label: "acciones",
            key: "id",
            render: (_, row) => (
                <div className="flex items-center gap-2">
                    <button
                        className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Editar"
                        style={{
                            backgroundColor: theme.palette.info.main + "20",
                            color: theme.palette.info.main,
                        }}
                        onClick={() => handleOpen(row)}
                    >
                        <Map size={18} color="blue" />
                    </button>
                    <button
                        className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Editar"
                        style={{
                            backgroundColor: theme.palette.info.main + "20",
                            color: theme.palette.info.main,
                        }}
                        onClick={() => handleOpen(row)}
                    >
                        <Edit size={18} color="green" />
                    </button>
                    <button
                        className="p-2 rounded-lg hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                        title={row.status ? "Cancelar" : "Activar"}
                        style={{
                            backgroundColor: row.status
                                ? theme.palette.error.main + "20"
                                : theme.palette.success.main + "20",
                            color: row.status
                                ? theme.palette.error.main
                                : theme.palette.success.main,
                        }}
                        onClick={() => handleConfirmDelete(row)}
                    >
                        {row.status ? <XCircle size={18} /> : <CheckCircle size={18} />}
                    </button>
                </div>
            ),
        },
    ] satisfies Array<{
        label: string;
        key: keyof BusAvailability | "bus.name" | "ruta.name";
        render?: (value: any, row: any) => ReactNode;
    }>;
    const headers: HeaderItems[] = data;

    return (
        <div
            className="p-6 space-y-6"
            style={{ color: theme.palette.text.primary }}
        >
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                <HeaderSection
                    title="Gestión de Disponibilidad de Viajes"
                    description="Administra y crea las disponibilidades de viajes para las rutas programadas."
                    buttonText="Nueva Disponibilidad"
                    buttonIcon={<Plus size={20} />}
                    onButtonClick={() => setOpenAddModal(true)}
                />
                <FilterPanel
                    searchText={searchText}
                    setSearchText={setSearchText}
                    searchLabel="Buscar"
                    filters={[]}
                    showExport={false}
                />
                <DataTable
                    isLoading={isLoading}
                    labelLoading="carando items..."
                    headerLabel={headers}
                    data={filteredData!}
                    meta={busAvailable?.meta}
                    page={page}
                    limit={limit}
                    onPageChange={handlePageChange}
                    onLimitChange={handleLimitChange}
                />

                <AcctionsModal
                    open={open}
                    handleClose={handleClose}
                    editing={editing}
                    form={form}
                    handleSelectChange={handleSelectChange}
                    handleTextChange={handleTextChange}
                    handleNumberChange={handleNumberChange}
                    handleSave={handleSave}
                    isSaving={updateAvailableMutation.isPending}
                />
            </div>

            <ConfirmModal
                open={showConfirmModal}
                icon={
                    selectedAvailable?.status ? (
                        <XCircle size={48} className="mx-auto mb-4 text-red-500" />
                    ) : (
                        <CheckCircle size={48} className="mx-auto mb-4 text-green-500" />
                    )
                }
                title={
                    selectedAvailable?.status
                        ? "¿Desactivar disponibilidad?"
                        : "¿Activar disponibilidad?"
                }
                description={
                    selectedAvailable?.status
                        ? "¿Estás seguro de que deseas desactivar esta disponibilidad?"
                        : "¿Estás seguro de que deseas activar esta disponibilidad?"
                }
                confirmText={
                    isPending
                        ? "Procesando..."
                        : selectedAvailable?.status
                            ? "Sí, desactivar"
                            : "Sí, activar"
                }
                cancelText="Cancelar"
                loading={isPending}
                confirmColor={
                    selectedAvailable?.status
                        ? theme.palette.error.main
                        : theme.palette.success.main
                }
                onClose={() => {
                    setShowConfirmModal(false);
                    setSelectedAvailable(null);
                }}
                onConfirm={handleDelete}
            />
            <AddModal
                open={openAddModal}
                handleClose={() => setOpenAddModal(false)}
            />
            <SnackbarUI
                open={snackbar.open}
                message={snackbar.message}
                severity={snackbar.severity}
                autoHideDuration={snackbar.autoHideDuration}
                anchorOrigin={snackbar.anchorOrigin}
                onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
            />
        </div>
    );
};

export default BusAvailable;
