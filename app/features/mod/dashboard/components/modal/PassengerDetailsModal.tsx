import { colors } from "@/theme/colors";
import {
    FontAwesome,
    Ionicons
} from "@expo/vector-icons";
import React from "react";
import {
    Image,
    Modal,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { TripRequestInterface } from "../../interfaces/TripsRequest.interface";
import { styles } from "../../styles/styles.dashboard";


interface PassengerDetailsModalProps {
    showPassengerDetails: boolean;
    setShowPassengerDetails: (value: boolean) => void;
    selectedTrip: TripRequestInterface | null;

}

const PassengerDetailsModal = ({
    showPassengerDetails,
    setShowPassengerDetails,
    selectedTrip,

}: PassengerDetailsModalProps) => {
    return (
        <Modal
            visible={showPassengerDetails}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setShowPassengerDetails(false)}
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Detalles del Viaje</Text>
                        <TouchableOpacity onPress={() => setShowPassengerDetails(false)}>
                            <Ionicons name="close" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    {selectedTrip && (
                        <>
                            <View style={styles.passengerModalInfo}>
                                <Image
                                    source={{
                                        uri: "https://randomuser.me/api/portraits/women/65.jpg",
                                    }}
                                    style={styles.modalAvatar}
                                />
                                <Text style={styles.modalPassengerName}>
                                    {selectedTrip.passengerName}
                                </Text>
                                <View style={styles.modalRating}>
                                    <Ionicons name="star" size={16} color={colors.warning} />
                                    <Text style={styles.modalRatingText}>
                                        {selectedTrip.rating}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.detailsList}>
                                <View style={styles.detailItem}>
                                    <FontAwesome
                                        name="money"
                                        size={16}
                                        color={colors.primary}
                                    />
                                    <Text style={styles.detailLabel}>Tarifa:</Text>
                                    <Text style={styles.detailValue}>{selectedTrip.fare}</Text>
                                </View>

                                <View style={styles.detailItem}>
                                    <Ionicons name="time" size={16} color={colors.primary} />
                                    <Text style={styles.detailLabel}>Tiempo estimado:</Text>
                                    <Text style={styles.detailValue}>{selectedTrip.time}</Text>
                                </View>

                                <View style={styles.detailItem}>
                                    <Ionicons
                                        name="navigate"
                                        size={16}
                                        color={colors.primary}
                                    />
                                    <Text style={styles.detailLabel}>Distancia:</Text>
                                    <Text style={styles.detailValue}>
                                        {selectedTrip.distance}
                                    </Text>
                                </View>

                                <View style={styles.detailItem}>
                                    <Ionicons
                                        name="navigate"
                                        size={16}
                                        color={colors.primary}
                                    />
                                    <Text style={styles.detailLabel}>Recogida:</Text>
                                    <Text style={styles.detailValue} numberOfLines={2}>
                                        {selectedTrip.pickup}
                                    </Text>
                                </View>

                                <View style={styles.detailItem}>
                                    <Ionicons
                                        name="location"
                                        size={16}
                                        color={colors.primary}
                                    />
                                    <Text style={styles.detailLabel}>Destino:</Text>
                                    <Text style={styles.detailValue} numberOfLines={2}>
                                        {selectedTrip.destination}
                                    </Text>
                                </View>

                                <View style={styles.detailItem}>
                                    <FontAwesome
                                        name="credit-card"
                                        size={16}
                                        color={colors.primary}
                                    />
                                    <Text style={styles.detailLabel}>Método de pago:</Text>
                                    <Text style={styles.detailValue}>
                                        {selectedTrip.paymentMethod}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.modalActions}>
                                <TouchableOpacity
                                    style={[
                                        styles.modalButton,
                                        { backgroundColor: colors.error },
                                    ]}
                                    onPress={() => {
                                        setShowPassengerDetails(false);
                                        /*  rejectTrip(selectedTrip.id); */
                                    }}
                                >
                                    <Text style={styles.modalButtonText}>Rechazar</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[
                                        styles.modalButton,
                                        { backgroundColor: colors.success },
                                    ]}
                                    onPress={() => {
                                        setShowPassengerDetails(false);
                                        /* acceptTrip(selectedTrip); */
                                    }}
                                >
                                    <Text style={styles.modalButtonText}>Aceptar</Text>
                                </TouchableOpacity>
                            </View>
                        </>
                    )}
                </View>
            </View>
        </Modal>
    )
}

export default PassengerDetailsModal