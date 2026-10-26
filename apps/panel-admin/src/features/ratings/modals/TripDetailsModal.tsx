import { Modal } from "@mui/material";
import {
    DirectionsCar,
    EmojiPeople,
    Star,
    StarBorder,
    Route as RouteIcon,
    Close
} from "@mui/icons-material";
import { Avatar, Chip, Rating, IconButton } from "@mui/material";
import { useTheme } from "@mui/material/styles";

// Interfaces
interface TripDetailsModalProps {
    open: boolean;
    onClose: () => void;
    trip: any | null;
    isMobile?: boolean;
}

const TripDetailsModal = ({ open, onClose, trip }: TripDetailsModalProps) => {
    const theme = useTheme();

    // Función para obtener el color según la calificación
    const getRatingColor = (rating: number) => {
        if (rating >= 90) return "#4caf50";
        if (rating >= 70) return "#ff9800";
        if (rating >= 50) return "#ffeb3b";
        return "#f44336";
    };

    // Función para normalizar calificación de 0-100 a 0-5
    const normalizeRating = (rating: number | null) => {
        if (rating === null) return 0;
        return (rating / 20);
    };

    if (!trip) return null;

    // Estilos basados en el theme
    const isDark = theme.palette.mode === 'dark';
    const backgroundColor = theme.palette.background.paper;
    const textPrimary = theme.palette.text.primary;
    const textSecondary = theme.palette.text.secondary;
    const borderColor = theme.palette.divider;

    return (
        <Modal
            open={open}
            onClose={onClose}
            className="flex items-center justify-center p-4"
        >
            <div
                className="rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
                style={{
                    backgroundColor,
                    color: textPrimary
                }}
            >
                {/* Header del Modal */}
                <div
                    className="flex items-center justify-between p-6 border-b"
                    style={{ borderColor }}
                >
                    <h2 className="text-2xl font-bold">
                        Detalles del Viaje
                    </h2>
                    <IconButton
                        onClick={onClose}
                        sx={{
                            color: textSecondary,
                            '&:hover': {
                                backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
                            }
                        }}
                    >
                        <Close />
                    </IconButton>
                </div>

                {/* Contenido del Modal con Scroll */}
                <div className="overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
                    <div className="p-6">
                        {/* Información de la Ruta */}
                        <div className="mb-6">
                            <div className="flex items-center gap-2 mb-3">
                                <RouteIcon sx={{ color: theme.palette.primary.main }} />
                                <h3 className="text-lg font-semibold">
                                    Información de la Ruta
                                </h3>
                            </div>
                            <div
                                className="p-4 rounded-lg border"
                                style={{
                                    borderColor,
                                    backgroundColor: theme.palette.background.default
                                }}
                            >
                                <h4 className="text-lg font-semibold mb-1">
                                    {trip.route?.name || "Sin ruta especificada"}
                                </h4>
                                {trip.route?.id && (
                                    <p style={{ color: textSecondary }} className="text-sm">
                                        ID de Ruta: {trip.route.id}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Información del Conductor */}
                        <div className="mb-6">
                            <div className="flex items-center gap-2 mb-3">
                                <DirectionsCar sx={{ color: theme.palette.primary.main }} />
                                <h3 className="text-lg font-semibold">Conductor</h3>
                            </div>
                            <div
                                className="border rounded-lg p-4"
                                style={{ borderColor }}
                            >
                                <div className="flex items-center gap-4 mb-4">
                                    <Avatar
                                        src={trip.driver.avatar}
                                        sx={{ width: 64, height: 64 }}
                                    >
                                        {trip.driver.alias.charAt(0)}
                                    </Avatar>
                                    <div>
                                        <h4 className="text-xl font-semibold">
                                            {trip.driver.alias}
                                        </h4>
                                        <p style={{ color: textSecondary }} className="text-sm">
                                            ID: {trip.driver.id}
                                        </p>
                                    </div>
                                </div>
                                <div
                                    className="border-t pt-3"
                                    style={{ borderColor }}
                                >
                                    <div className="flex items-center gap-3 mb-2">
                                        <Rating
                                            value={normalizeRating(trip.driver.driverScore.currentScore)}
                                            precision={0.1}
                                            readOnly
                                            icon={<Star sx={{ color: theme.palette.warning.main }} />}
                                            emptyIcon={<StarBorder sx={{ color: theme.palette.text.disabled }} />}
                                        />
                                        <Chip
                                            label={`${trip.driver.driverScore.currentScore}%`}
                                            sx={{
                                                backgroundColor: getRatingColor(trip.driver.driverScore.currentScore),
                                                color: "white",
                                                fontWeight: "bold",
                                            }}
                                        />
                                    </div>
                                    <p style={{ color: textSecondary }} className="text-sm">Score del conductor</p>
                                </div>
                            </div>
                        </div>

                        {/* Información de los Pasajeros */}
                        <div className="mb-6">
                            <div className="flex items-center gap-2 mb-3">
                                <EmojiPeople sx={{ color: theme.palette.secondary.main }} />
                                <h3 className="text-lg font-semibold">
                                    Pasajeros ({trip.reservations.length})
                                </h3>
                            </div>
                            <div className="grid gap-4">
                                {trip.reservations.map((reservation: any, index: number) => (
                                    <div
                                        key={index}
                                        className="border rounded-lg p-4"
                                        style={{ borderColor }}
                                    >
                                        <div className="flex items-center gap-4 mb-3">
                                            <Avatar
                                                src={reservation.passenger.avatar}
                                                sx={{ width: 48, height: 48 }}
                                            >
                                                {reservation.passenger.first_name.charAt(0)}
                                            </Avatar>
                                            <div className="flex-1">
                                                <h4 className="text-lg font-semibold">
                                                    {reservation.passenger.first_name} {reservation.passenger.last_name}
                                                </h4>
                                                <p style={{ color: textSecondary }} className="text-sm">
                                                    Score: {reservation.passenger.passengerScore?.[0]?.currentScore || 0}%
                                                </p>
                                            </div>
                                            {reservation.rating !== null && (
                                                <div className="text-right">
                                                    <div className="flex items-center gap-2 justify-end mb-1">
                                                        <Rating
                                                            value={normalizeRating(reservation.rating)}
                                                            precision={0.1}
                                                            readOnly
                                                            size="small"
                                                            icon={<Star sx={{ color: theme.palette.warning.main }} />}
                                                            emptyIcon={<StarBorder sx={{ color: theme.palette.text.disabled }} />}
                                                        />
                                                        <Chip
                                                            label={`${reservation.rating}%`}
                                                            size="small"
                                                            sx={{
                                                                backgroundColor: getRatingColor(reservation.rating),
                                                                color: "white",
                                                                fontWeight: "bold",
                                                            }}
                                                        />
                                                    </div>
                                                    <p style={{ color: textSecondary }} className="text-xs">Calificación del pasajero</p>
                                                </div>
                                            )}
                                        </div>
                                        {reservation.rating === null && (
                                            <p style={{ color: textSecondary }} className="text-sm italic">No calificado</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Calificación del Viaje */}
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold mb-3">
                                Calificación del Viaje
                            </h3>
                            <div
                                className="border rounded-lg p-4"
                                style={{ borderColor }}
                            >
                                {trip.tripRating !== null ? (
                                    <div className="flex items-center gap-4">
                                        <Rating
                                            value={normalizeRating(trip.tripRating)}
                                            precision={0.1}
                                            readOnly
                                            size="large"
                                            icon={<Star sx={{ color: theme.palette.warning.main }} />}
                                            emptyIcon={<StarBorder sx={{ color: theme.palette.text.disabled }} />}
                                        />
                                        <Chip
                                            label={`${trip.tripRating}%`}
                                            sx={{
                                                backgroundColor: getRatingColor(trip.tripRating),
                                                color: "white",
                                                fontWeight: "bold",
                                                fontSize: '1rem'
                                            }}
                                        />
                                    </div>
                                ) : (
                                    <p style={{ color: textSecondary }} className="italic">Sin calificación del viaje</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer del Modal */}
                <div
                    className="flex justify-end p-6 border-t"
                    style={{
                        borderColor,
                        backgroundColor: theme.palette.background.default
                    }}
                >
                    <button
                        onClick={onClose}
                        className="px-6 py-2 text-white rounded-lg transition-colors font-medium"
                        style={{
                            backgroundColor: theme.palette.primary.main,
                        }}
                        onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = theme.palette.primary.dark;
                        }}
                        onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = theme.palette.primary.main;
                        }}
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default TripDetailsModal;