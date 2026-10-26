import { Text, View } from "react-native";

import { TripResponse } from "../interfaces/TripDetails.interface";
import { styles } from "../styles/styles";

interface StatusTripProps {
    currentTrip: TripResponse;
    statusMap: Record<string, string>;
    statusColors: Record<string, string>;
    statusBackgroundColors: Record<string, string>;
    formatDate: (dateString: string) => string;
}

const StatusTrip = ({
    currentTrip,
    statusMap,
    statusColors,
    statusBackgroundColors,
    formatDate,
}: StatusTripProps) => {
    // Tomamos el estado de la primera reserva como representativo del viaje
    const mainReservation = currentTrip.reservations[0];
    const status = mainReservation?.rideStatus || "WAITING";

    // Si tu backend te devuelve una fecha de creación o salida, deberías mapearla aquí
    const tripDate = (mainReservation as any)?.reservationDate || new Date().toISOString();

    return (
        <View
            style={[
                styles.statusSection,
                { backgroundColor: statusBackgroundColors[status] || "#EEE" },
            ]}
        >
            <View style={styles.statusRow}>
                <View style={styles.statusBadge}>
                    <View
                        style={[
                            styles.statusIndicator,
                            { backgroundColor: statusColors[status] || "gray" },
                        ]}
                    />
                    <Text
                        style={[
                            styles.statusText,
                            { color: statusColors[status] || "gray" },
                        ]}
                    >
                        {statusMap[status] || "Desconocido"}
                    </Text>
                </View>
                <Text style={styles.tripTime}>{formatDate(tripDate)}</Text>
            </View>
        </View>
    );
};

export default StatusTrip;

/* 
import { Text, View } from "react-native";
import { styles } from "../screen/TripDetailsScreen";
import { CurrentTripInterface } from "../interfaces/CurrentTripInterface";
import { TripResponse } from "../interfaces/TripDetails.interface";

interface StatusTripProps {
    currentTrip: TripResponse;
    statusMap: Record<NonNullable<TripResponse["status"]>, string>;
    statusColors: Record<NonNullable<TripResponse["status"]>, string>;
    statusBackgroundColors: Record<NonNullable<TripResponse["status"]>, string>;
    formatDate: (dateString: string) => string;
}

const StatusTrip = ({
    currentTrip,
    statusMap,
    statusColors,
    statusBackgroundColors,
    formatDate,
}: StatusTripProps) => {
    return (
        <View
            style={[
                styles.statusSection,
                { backgroundColor: statusBackgroundColors[currentTrip.status] },
            ]}
        >
            <View style={styles.statusRow}>
                <View style={styles.statusBadge}>
                    <View
                        style={[
                            styles.statusIndicator,
                            { backgroundColor: statusColors[currentTrip.status] },
                        ]}
                    />
                    <Text
                        style={[
                            styles.statusText,
                            { color: statusColors[currentTrip.status] },
                        ]}
                    >
                        {currentTrip.status ? statusMap[currentTrip.status] : ""}
                    </Text>
                </View>
                <Text style={styles.tripTime}>{formatDate(currentTrip.time)}</Text>
            </View>
        </View>
    );
};

export default StatusTrip;
 */