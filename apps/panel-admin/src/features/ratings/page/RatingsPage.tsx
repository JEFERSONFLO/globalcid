import {
    DirectionsCar,
    EmojiPeople,
    Route as RouteIcon,
    Search,
    Star,
    StarBorder,
    Visibility,
} from "@mui/icons-material";
import {
    Avatar,
    Box,
    Button,
    Card,
    Chip,
    Container,
    InputAdornment,
    Paper,
    Rating,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    Typography,
    useMediaQuery
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useMemo, useState } from "react";
import { useRatings } from "../hook/useRatings";
import TripDetailsModal from "../modals/TripDetailsModal";
import type { Driver, RatingItem, Reservation, Route, TripResponseItem } from "../services/ratings.service";


// TYPE para el objeto "allTrips" procesado
interface TripProcessed {
    tripId: string;
    driver: Driver;
    tripRating: number;
    reservations: Reservation[];
    route?: Route;
}
const RatingsPage = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));

    // useRatings típicamente retorna { data, isLoading, error }
    const { data: ratingsData } = useRatings() as {
        data: TripResponseItem[] | null;
        isLoading: boolean;
        error: unknown;
    };

    const [searchTerm, setSearchTerm] = useState<string>("");
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);
    const [selectedTrip, setSelectedTrip] = useState<TripProcessed | null>(null);
    const [modalOpen, setModalOpen] = useState<boolean>(false);

    const getRatingColor = (rating: number): string => {
        if (rating >= 90) return "#4caf50";
        if (rating >= 70) return "#ff9800";
        if (rating >= 50) return "#ffeb3b";
        return "#f44336";
    };

    const normalizeRating = (rating: number | null): number => {
        if (rating === null) return 0;
        return rating / 20;
    };

    // -------------------------
    // asegurar datos seguros
    // -------------------------
    const safeTripsData: RatingItem[] = useMemo(() => {
        if (!ratingsData) return [];

        if (Array.isArray(ratingsData)) {
            return ratingsData
                .map((item) => item.Trip ?? item)
                .filter((t): t is RatingItem => Boolean(t));
        }

        return [];
    }, [ratingsData]);

    // -------------------------
    // procesado
    // -------------------------
    const allTrips: TripProcessed[] = useMemo(() => {
        return safeTripsData.map((trip) => ({
            tripId: trip.id,
            driver: trip.driver,
            tripRating: trip.rating,
            reservations: trip.reservations || [],
            route: trip.reservations?.[0]?.route,
        }));
    }, [safeTripsData]);

    const filteredData: TripProcessed[] = useMemo(() => {
        const term = searchTerm.toLowerCase();

        return allTrips.filter((trip) => {
            const matchDriver = trip.driver.alias.toLowerCase().includes(term);

            const matchPassenger = trip.reservations.some((r) =>
                r.passenger.first_name.toLowerCase().includes(term) ||
                r.passenger.last_name.toLowerCase().includes(term)
            );

            const matchRoute = trip.route?.name.toLowerCase().includes(term);

            return matchDriver || matchPassenger || matchRoute;
        });
    }, [allTrips, searchTerm]);

    const paginatedData = useMemo(() => {
        return filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    }, [filteredData, page, rowsPerPage]);

    // -------------------------
    // estadísticas
    // -------------------------
    const calculateStats = () => {
        const totalTrips = allTrips.length;

        const validTripRatings = allTrips.filter((t) => t.tripRating !== null);

        const averageTripRating =
            validTripRatings.length > 0
                ? validTripRatings.reduce((a, t) => a + (t.tripRating || 0), 0) /
                validTripRatings.length
                : 0;

        const uniqueDrivers = new Set(allTrips.map((t) => t.driver.id)).size;

        const uniqueRoutes = new Set(
            allTrips.map((t) => t.route?.name).filter(Boolean)
        ).size;

        const allPassengers = allTrips.flatMap((t) =>
            t.reservations.map((r) => r.passenger.id)
        );

        const uniquePassengers = new Set(allPassengers).size;

        return {
            totalTrips,
            averageTripRating,
            uniqueDrivers,
            uniqueRoutes,
            uniquePassengers,
        };
    };

    const {
        averageTripRating,
        uniqueDrivers,
        uniqueRoutes,
        uniquePassengers,
    } = calculateStats();

    const handleChangePage = (
        event: unknown,
        newPage: number
    ) => {
        setPage(newPage);
        void event
    };

    const handleChangeRowsPerPage = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleViewDetails = (trip: TripProcessed) => {
        setSelectedTrip(trip);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setSelectedTrip(null);
    };



    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Typography
                    variant="h3"
                    component="h1"
                    gutterBottom
                    sx={{
                        color: theme.palette.text.primary,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                    }}
                >
                    <Star sx={{ fontSize: 40, color: theme.palette.primary.main }} />
                    Calificaciones por Viaje
                </Typography>
                <Typography
                    variant="h6"
                    sx={{
                        color: theme.palette.text.secondary,
                        maxWidth: 600,
                    }}
                >
                    Revisa las calificaciones de cada viaje individual.
                </Typography>
            </Box>

            {/* Estadísticas Resumen */}
            <Box
                sx={{
                    display: "flex",
                    gap: 3,
                    mb: 4,
                    flexDirection: isMobile ? "column" : "row",
                }}
            >
                <Paper
                    sx={{
                        p: 3,
                        flex: 1,
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: 2,
                        textAlign: "center",
                        minWidth: isMobile ? "auto" : 200,
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 1,
                            mb: 2,
                        }}
                    >
                        <DirectionsCar
                            sx={{
                                color: theme.palette.primary.main,
                                fontSize: 32,
                            }}
                        />
                        <Typography variant="h6" color="text.primary">
                            Conductores
                        </Typography>
                    </Box>
                    <Typography variant="h4" color="primary" fontWeight="bold">
                        {uniqueDrivers}
                    </Typography>
                </Paper>

                <Paper
                    sx={{
                        p: 3,
                        flex: 1,
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: 2,
                        textAlign: "center",
                        minWidth: isMobile ? "auto" : 200,
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 1,
                            mb: 2,
                        }}
                    >
                        <Star
                            sx={{
                                color: theme.palette.warning.main,
                                fontSize: 32,
                            }}
                        />
                        <Typography variant="h6" color="text.primary">
                            Calificación Viaje
                        </Typography>
                    </Box>
                    <Typography variant="h4" color="warning.main" fontWeight="bold">
                        {averageTripRating.toFixed(0)}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {normalizeRating(averageTripRating).toFixed(1)}/5
                    </Typography>
                </Paper>

                <Paper
                    sx={{
                        p: 3,
                        flex: 1,
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: 2,
                        textAlign: "center",
                        minWidth: isMobile ? "auto" : 200,
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 1,
                            mb: 2,
                        }}
                    >
                        <RouteIcon
                            sx={{
                                color: theme.palette.secondary.main,
                                fontSize: 32,
                            }}
                        />
                        <Typography variant="h6" color="text.primary">
                            Rutas
                        </Typography>
                    </Box>
                    <Typography variant="h4" color="secondary.main" fontWeight="bold">
                        {uniqueRoutes}
                    </Typography>
                </Paper>

                <Paper
                    sx={{
                        p: 3,
                        flex: 1,
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: 2,
                        textAlign: "center",
                        minWidth: isMobile ? "auto" : 200,
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 1,
                            mb: 2,
                        }}
                    >
                        <EmojiPeople
                            sx={{
                                color: theme.palette.info.main,
                                fontSize: 32,
                            }}
                        />
                        <Typography variant="h6" color="text.primary">
                            Pasajeros
                        </Typography>
                    </Box>
                    <Typography variant="h4" color="info.main" fontWeight="bold">
                        {uniquePassengers}
                    </Typography>
                </Paper>
            </Box>

            {/* Buscador y Controles */}
            <Box sx={{ mb: 3, display: "flex", gap: 2, flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "stretch" : "center" }}>
                <TextField
                    fullWidth={isMobile}
                    placeholder="Buscar conductor, pasajero o ruta..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setPage(0);
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search sx={{ color: theme.palette.text.secondary }} />
                            </InputAdornment>
                        ),
                    }}
                    sx={{
                        maxWidth: isMobile ? "100%" : 400,
                        "& .MuiOutlinedInput-root": {
                            backgroundColor: theme.palette.background.paper,
                        }
                    }}
                />
                <Box sx={{ flex: 1 }} />
                <Typography variant="body2" color="text.secondary" sx={{ alignSelf: "center" }}>
                    {filteredData.length} viaje(s) encontrado(s)
                </Typography>
            </Box>

            {/* Tabla de Calificaciones por Viaje */}
            <Card
                sx={{
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 2,
                    overflow: "hidden",
                }}
            >
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[900] : theme.palette.grey[100] }}>
                                <TableCell sx={{ fontWeight: "bold" }}>Ruta</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Conductor</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Pasajeros</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Calificación Viaje</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Acciones</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedData.map((trip) => (
                                <TableRow
                                    key={trip.tripId}
                                    sx={{
                                        '&:hover': {
                                            backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[800] : theme.palette.grey[50],
                                        },
                                        borderBottom: `1px solid ${theme.palette.divider}`
                                    }}
                                >
                                    {/* Columna Ruta */}
                                    <TableCell>
                                        <Typography variant="subtitle2" fontWeight="600">
                                            {trip.route?.name || "Sin ruta"}
                                        </Typography>
                                    </TableCell>

                                    {/* Columna Conductor */}
                                    <TableCell>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <Avatar
                                                src={trip.driver.avatar}
                                                sx={{
                                                    width: 32,
                                                    height: 32,
                                                    backgroundColor: theme.palette.primary.main,
                                                }}
                                            >
                                                {trip.driver.alias.charAt(0)}
                                            </Avatar>
                                            <Typography variant="body2">
                                                {trip.driver.alias}
                                            </Typography>
                                        </Box>
                                    </TableCell>

                                    {/* Columna Pasajeros */}
                                    <TableCell>
                                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                                            {trip.reservations.slice(0, 2).map((reservation, index) => (
                                                <Box key={index} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                    <Avatar
                                                        src={reservation.passenger.avatar}
                                                        sx={{
                                                            width: 24,
                                                            height: 24,
                                                            backgroundColor: theme.palette.secondary.main,
                                                        }}
                                                    >
                                                        {reservation.passenger.first_name.charAt(0)}
                                                    </Avatar>
                                                    <Typography variant="body2" fontSize="0.8rem">
                                                        {reservation.passenger.first_name} {reservation.passenger.last_name}
                                                    </Typography>
                                                </Box>
                                            ))}
                                            {trip.reservations.length > 2 && (
                                                <Typography variant="body2" color="text.secondary" fontSize="0.8rem">
                                                    +{trip.reservations.length - 2} más
                                                </Typography>
                                            )}
                                        </Box>
                                    </TableCell>

                                    {/* Columna Calificación Viaje */}
                                    <TableCell>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            {trip.tripRating !== null ? (
                                                <>
                                                    <Rating
                                                        value={normalizeRating(trip.tripRating)}
                                                        precision={0.1}
                                                        readOnly
                                                        size="small"
                                                        icon={<Star sx={{ color: theme.palette.warning.main }} />}
                                                        emptyIcon={<StarBorder sx={{ color: theme.palette.text.disabled }} />}
                                                    />
                                                    <Chip
                                                        label={`${trip.tripRating}%`}
                                                        size="small"
                                                        sx={{
                                                            backgroundColor: getRatingColor(trip.tripRating),
                                                            color: "white",
                                                            fontWeight: "bold",
                                                        }}
                                                    />
                                                </>
                                            ) : (
                                                <Typography variant="body2" color="text.disabled" fontStyle="italic">
                                                    Sin calificación
                                                </Typography>
                                            )}
                                        </Box>
                                    </TableCell>

                                    {/* Columna Acciones */}
                                    <TableCell>
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            startIcon={<Visibility />}
                                            onClick={() => handleViewDetails(trip)}
                                            sx={{
                                                borderColor: theme.palette.primary.main,
                                                color: theme.palette.primary.main,
                                                '&:hover': {
                                                    backgroundColor: theme.palette.primary.main,
                                                    color: 'white',
                                                }
                                            }}
                                        >
                                            Ver detalles
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Paginación */}
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25]}
                    component="div"
                    count={filteredData.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    labelRowsPerPage="Viajes por página:"
                    labelDisplayedRows={({ from, to, count }) =>
                        `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
                    }
                    sx={{
                        borderTop: `1px solid ${theme.palette.divider}`,
                        backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[900] : theme.palette.grey[100],
                    }}
                />
            </Card>

            {/* Modal de Detalles */}
            <TripDetailsModal
                open={modalOpen}
                onClose={handleCloseModal}
                trip={selectedTrip}
                isMobile={isMobile}
            />

            {/* Mensaje si no hay datos */}
            {allTrips.length === 0 && (
                <Box
                    sx={{
                        textAlign: "center",
                        py: 8,
                        color: theme.palette.text.secondary,
                    }}
                >
                    <StarBorder sx={{ fontSize: 64, mb: 2, opacity: 0.5 }} />
                    <Typography variant="h6" gutterBottom>
                        No hay viajes calificados disponibles
                    </Typography>
                    <Typography variant="body2">
                        Los viajes calificados aparecerán aquí una vez que se completen las reservaciones.
                    </Typography>
                </Box>
            )}

            {/* Mensaje si no hay resultados de búsqueda */}
            {allTrips.length > 0 && filteredData.length === 0 && (
                <Box
                    sx={{
                        textAlign: "center",
                        py: 8,
                        color: theme.palette.text.secondary,
                    }}
                >
                    <Search sx={{ fontSize: 64, mb: 2, opacity: 0.5 }} />
                    <Typography variant="h6" gutterBottom>
                        No se encontraron viajes
                    </Typography>
                    <Typography variant="body2">
                        No hay viajes que coincidan con "{searchTerm}"
                    </Typography>
                </Box>
            )}
        </Container>
    );
};

export default RatingsPage;