import { Visibility as ViewIcon } from "@mui/icons-material";
import { Avatar, Chip } from "@mui/material";
import { GridActionsCellItem, type GridColDef, type GridRowParams } from "@mui/x-data-grid";
import { statusMap, type Reservation, type ReservationStatus } from "../../types/reservation.type";
import { getReservationPassengerName, getReservationDocument } from "../../utils/reservationDisplay";

export const getReservationColumns = (
    handleViewDetails: (reservation: Reservation) => void,
): GridColDef<Reservation>[] => [
        {
            field: "avatar",
            headerName: "Foto",
            width: 80,
            renderCell: (params) => (
                <Avatar
                    src={params.row.passenger?.avatar}
                    alt={getReservationPassengerName(params.row)}
                />
            ),
            sortable: false,
            filterable: false,
        },
        {
            field: "customerName",
            headerName: "Cliente",
            flex: 1,
            minWidth: 140,
            valueGetter: (_, row) => getReservationPassengerName(row),
            renderCell: (params) => (
                <p>{getReservationPassengerName(params.row)}</p>
            ),
        },
        {
            field: "dni",
            headerName: "Documento",
            flex: 1,
            minWidth: 120,
            valueGetter: (_, row) => getReservationDocument(row),
            renderCell: (params) => <p>{getReservationDocument(params.row)}</p>,
        },
        {
            field: "route",
            headerName: "Ruta",
            flex: 1,
            minWidth: 150,
            valueGetter: (_, row) => row.route?.name ?? "N/A",
            renderCell: (params) => <p>{params.row.route?.name ?? "N/A"}</p>,
        },
        {
            field: "bus",
            headerName: "Bus",
            width: 120,
            valueGetter: (_, row) => row.bus?.name ?? "N/A",
            renderCell: (params) => <p>{params.row.bus?.name ?? "N/A"}</p>,
        },
        {
            field: "totalPrice",
            headerName: "Precio Total",
            width: 120,
            renderCell: (params) => <p>${params.row.totalPrice}</p>,
        },
        {
            field: "startDate",
            headerName: "Fecha de Viaje",
            width: 150,
            valueGetter: (_, row) => row.busAvailability?.startDate ?? "",
            renderCell: (params) => (
                <p>
                    {params.row.busAvailability?.startDate
                        ? new Date(params.row.busAvailability.startDate).toLocaleDateString()
                        : "N/A"}
                </p>
            ),
        },
        {
            field: "status",
            headerName: "Estado",
            width: 120,
            renderCell: (params) => {
                const status = params.value as ReservationStatus;
                const color =
                    status === "ACCEPTED"
                        ? "success"
                        : status === "PENDING"
                            ? "warning"
                            : status === "REJECTED" || status === "DENIED"
                                ? "error"
                                : "default";

                return (
                    <Chip
                        label={statusMap[status] || status}
                        color={color as any}
                        size="small"
                    />
                );
            },
        },
        {
            field: "actions",
            type: "actions",
            headerName: "Acciones",
            width: 120,
            getActions: (params: GridRowParams<Reservation>) => [
                <GridActionsCellItem
                    icon={<ViewIcon />}
                    label="Ver detalles"
                    onClick={() => handleViewDetails(params.row)}
                /*  showInMenu */
                />
            ],
        },
    ];
