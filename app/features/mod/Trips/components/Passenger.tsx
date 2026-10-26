import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { Reservation, TripResponse } from "../interfaces/TripDetails.interface";
import { styles } from "../styles/styles";

interface PassengerProps {
    currentTrip: TripResponse;
    handlePickupPassenger: (reservationId: string) => void;
    handleLocation: (reservationId: string) => void;
    openPassengerDetails: (reservation: Reservation) => void;
}

const Passenger = ({
    currentTrip,
    handlePickupPassenger,
    handleLocation,
    openPassengerDetails,
}: PassengerProps) => {
    const reservations = currentTrip.reservations || [];
    const renderActionButton = (reservation: Reservation) => {
        switch (reservation.rideStatus) {
            case "WAITING":
                return (
                    <TouchableOpacity
                        style={styles.pickupButton}
                        onPress={() => handlePickupPassenger(reservation.id)}
                    >
                        <Ionicons name="car" size={18} color={colors.primary} />
                        <Text style={styles.pickupButtonText}>Recoger</Text>
                    </TouchableOpacity>
                );

            case "ON_THE_WAY":
                return null;

            case "PICKED_UP":
                return (
                    <View style={[styles.pickupButton, { opacity: 0.6 }]}>
                        <Ionicons
                            name="checkmark-circle"
                            size={18}
                            color={colors.success}
                        />
                        <Text style={styles.pickupButtonText}>Ya está a bordo</Text>
                    </View>
                );

            case "DROPPED_OFF":
                return (
                    <View style={[styles.pickupButton, { opacity: 0.6 }]}>
                        <Ionicons name="flag" size={18} color={colors.info} />
                        <Text style={styles.pickupButtonText}>Finalizado</Text>
                    </View>
                );

            default:
                return (
                    <View style={[styles.pickupButton, { opacity: 0.6 }]}>
                        <Ionicons name="help" size={18} color={colors.muted} />
                        <Text style={styles.pickupButtonText}>Sin acción</Text>
                    </View>
                );
        }
    };

    return (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Ionicons name="people-circle" size={22} color={colors.primary} />
                <Text style={styles.sectionTitle}>
                    Pasajeros ({currentTrip.occupiedSeats})
                </Text>
            </View>

            {reservations.length > 0 ? (
                reservations.map((reservation) => {
                    const passenger = reservation.passenger;
                    const credits =
                        reservation.seatsReserved * reservation.route.costPerSeat;

                    return (
                        <View key={reservation.id} style={[styles.passengerCard]}>
                            <View style={styles.passengerInfo}>
                                <View
                                    style={[
                                        styles.passengerAvatar,
                                        { backgroundColor: colors.primary + "20" },
                                    ]}
                                >
                                    <Image
                                        source={
                                            passenger?.avatar
                                                ? { uri: passenger.avatar }
                                                : { uri: "https://cdn-icons-png.flaticon.com/512/847/847969.png" }
                                        }
                                        style={{ width: 48, height: 48, borderRadius: 24 }}
                                    />


                                </View>

                                <View style={styles.passengerDetails}>
                                    <View>
                                        <Text style={styles.passengerName}>
                                            {passenger?.first_name || "Pasajero externo"} {passenger?.last_name || ""}
                                        </Text>

                                        <Text style={styles.passengerSeats}>
                                            {reservation.seatsReserved} asiento(s) • {credits}{" "}
                                            créditos
                                        </Text>
                                    </View>
                                    {/* Acciones movidas debajo del nombre */}
                                    <View style={styles.passengerActions}>
                                        {renderActionButton(reservation)}

                                        <TouchableOpacity
                                            style={styles.pickupButton}
                                            onPress={() => handleLocation(reservation.id)}
                                        >
                                            <Ionicons name="location-outline" size={18} color={colors.primary} />
                                            <Text style={styles.pickupButtonText}>Ver ubicación</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={styles.detailsButton}
                                            onPress={() => openPassengerDetails(reservation)}
                                        >
                                            <Text style={styles.detailsButtonText}>Detalles</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </View>
                    );
                })
            ) : (
                <View style={styles.noPassengers}>
                    <Ionicons name="people-outline" size={40} color={colors.muted} />
                    <Text style={styles.noPassengersText}>
                        No hay información de pasajeros disponible
                    </Text>
                </View>
            )}
        </View >
    );
};

export default Passenger;
