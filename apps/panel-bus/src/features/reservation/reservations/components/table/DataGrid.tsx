import {
    Avatar,
    Card,
    CardContent,
    Chip,
    Grid as MuiGrid,
    Typography,
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";

import type { Reservation } from "../../types/reservation.type";
import { getReservationColumns } from "./Columns";
import { getReservationPassengerName } from "../../utils/reservationDisplay";

interface ReservationTableProps {
    reservations?: Reservation[];
    onView: (reservation: Reservation) => void;
    viewMode: "table" | "card";
    selectedItems: (string | number)[];
    onSelectItems: React.Dispatch<React.SetStateAction<(string | number)[]>>;
}

export function ReservationTable({
    reservations,
    onView,
    viewMode,
}: ReservationTableProps) {
    if (viewMode === "card") {
        return (
            <MuiGrid container spacing={2}>
                {reservations?.map((reservation) => {
                    const passengerName = getReservationPassengerName(reservation);

                    return (
                        <Card
                            key={reservation.id}
                            variant="outlined"
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                p: 2,
                                gap: 2,
                                cursor: "pointer",
                                "&:hover": {
                                    backgroundColor: "action.hover",
                                }
                            }}
                            onClick={() => onView(reservation)}
                        >
                            <Avatar
                                src={reservation.passenger?.avatar}
                                alt={passengerName}
                            />
                            <CardContent sx={{ flexGrow: 1 }}>
                                <Typography variant="subtitle1">
                                    {passengerName}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {reservation.route?.name ?? "Ruta no disponible"} • {reservation.bus?.name ?? "Bus no disponible"}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Asientos: {reservation.seatsReserved}
                                </Typography>
                                <Chip
                                    label={reservation.status}
                                    color={
                                        reservation.status === "ACCEPTED"
                                            ? "success"
                                            : reservation.status === "PENDING"
                                                ? "warning"
                                                : "error"
                                    }
                                    size="small"
                                    sx={{ mt: 1 }}
                                />
                            </CardContent>
                        </Card>
                    );
                })}
            </MuiGrid>
        );
    }

    // Modo tabla por defecto
    return (
        <DataGrid
            rows={reservations || []}
            columns={getReservationColumns(onView,)}
            getRowId={(row) => row.id}
            slots={{ toolbar: GridToolbar }}
            slotProps={{
                toolbar: {
                    showQuickFilter: true,
                    printOptions: { disableToolbarButton: true },
                    csvOptions: { disableToolbarButton: true },
                },
            }}

            initialState={{
                pagination: {
                    paginationModel: { pageSize: 10, page: 0 },
                },
            }}
            sx={{
                bgcolor: "background.default",
                color: "text.primary",
                "& .MuiDataGrid-cell": {
                    color: "inherit",
                },
                "& .MuiDataGrid-columnHeaders": {
                    backgroundColor: "background.paper",
                    color: "inherit",
                },
                "& .MuiDataGrid-row:hover": {
                    backgroundColor: "action.hover",
                },
                "& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus": {
                    outline: "none",
                },
            }}
        />
    );
}
