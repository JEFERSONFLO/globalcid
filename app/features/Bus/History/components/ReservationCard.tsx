// components/ReservationCard.tsx
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { ReservationItem } from "../services/history.service";

interface Props {
    item: ReservationItem;
    onViewDetails: (id: string) => void;
    getStatusColor: (status: string) => string;
    getStatusText: (status: string) => string;
    styles: any; // Mantener los estilos desde el archivo principal
}

const ReservationCard: React.FC<Props> = ({ item, onViewDetails, getStatusColor, getStatusText, styles }) => {
    return (
        <View style={styles.requestCard}>
            <View style={styles.requestHeader}>
                <View style={styles.passengerInfo}>
                    <Image
                        source={{
                            uri:
                                item?.bus?.company?.publicData?.logoUrl ||
                                "https://etabroad.com/wp-content/uploads/2017/06/IMG_0256-800x534.jpg",
                        }}
                        style={styles.avatar}
                    />
                    <View style={styles.passengerDetails}>
                        <Text style={styles.passengerName}>{item?.bus?.company?.name}</Text>

                        <Text style={styles.ratingText}>
                            {item?.busAvailability?.departureTerminalName}
                            {item?.busAvailability?.arrivalTerminalName}
                        </Text>

                        <Text style={styles.ratingText}>
                            Encomienda: {item.encomienda ? "Sí" : "No"}
                        </Text>
                    </View>
                </View>

                <View style={styles.statusTime}>
                    <View
                        style={[
                            styles.statusBadge,
                            { backgroundColor: getStatusColor(item.status) + "20" },
                        ]}
                    >
                        <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                            {getStatusText(item.status)}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.tripDetails}>
                <View style={styles.tripStats}>
                    <View style={styles.tripStat}>
                        <Text style={styles.tripStatValue}>S/ {item.totalPrice}</Text>
                        <Text style={styles.tripStatLabel}>Precio</Text>
                    </View>

                    <View style={styles.tripStat}>
                        <Text style={styles.tripStatValue}>{item.busAvailability.departureTime}</Text>
                        <Text style={styles.tripStatLabel}>Salida</Text>
                    </View>

                    <View style={styles.tripStat}>
                        <Text style={styles.tripStatValue}>{item.busAvailability.arrivalTime}</Text>
                        <Text style={styles.tripStatLabel}>Llegada</Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.detailsButton}
                    onPress={() => onViewDetails(item.id)}
                >
                    <Text style={styles.detailsButtonText}>Ver detalles</Text>
                    <Ionicons name="chevron-forward" size={16} color={colors.primary} />
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default ReservationCard;
