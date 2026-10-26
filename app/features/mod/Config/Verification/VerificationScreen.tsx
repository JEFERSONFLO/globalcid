import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import React from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useDriverMe } from "../VehicleInfo/hooks/useDriverMe";
import { Photos, Vehicles } from "../VehicleInfo/services/drive.service";

type VerificationStatus = "approved" | "rejected" | "pending";

interface VerifiedPhoto extends Photos {
    status: VerificationStatus;
    adminComment?: string;
}

export default function VerificationScreen() {
    const { data: driverData, isLoading, error } = useDriverMe();

    // ✅ Todas las fotos salen aprobadas
    const getVerifiedPhotos = (vehicle: Vehicles): VerifiedPhoto[] => {
        if (!vehicle.photos || vehicle.photos.length === 0) return [];

        return vehicle.photos.map((photo) => ({
            ...photo,
            status: "approved",
            adminComment: undefined,
        }));
    };

    const getMainVehicle = (): Vehicles | null => {
        if (!driverData?.driverProfile?.vehicles?.length) return null;
        return driverData.driverProfile.vehicles[0];
    };

    const vehicle = getMainVehicle();
    const verifiedPhotos = vehicle ? getVerifiedPhotos(vehicle) : [];

    const getStatusColor = (status: VerificationStatus) => {
        switch (status) {
            case "approved":
                return colors.success;
            case "rejected":
                return colors.error;
            case "pending":
                return colors.warning;
            default:
                return colors.muted;
        }
    };

    const getStatusText = (status: VerificationStatus) => {
        switch (status) {
            case "approved":
                return "Aprobado";
            case "rejected":
                return "Rechazado";
            case "pending":
                return "Pendiente";
            default:
                return "Desconocido";
        }
    };

    const renderPhotoItem = ({ item }: { item: VerifiedPhoto }) => (
        <View style={styles.photoCard}>
            <Image
                source={{ uri: item.url }}
                style={styles.photoItem}
                resizeMode="cover"
            />
            <View
                style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(item.status) },
                ]}
            >
                <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
            </View>
            {item.status === "rejected" && item.adminComment && (
                <View style={styles.commentContainer}>
                    <Text style={styles.commentLabel}>Comentario del administrador:</Text>
                    <Text style={styles.commentText}>{item.adminComment}</Text>
                </View>
            )}
        </View>
    );

    const isAllApproved =
        verifiedPhotos.length > 0 &&
        verifiedPhotos.every((photo) => photo.status === "approved");
    const hasRejected = verifiedPhotos.some(
        (photo) => photo.status === "rejected"
    );
    const hasPending = verifiedPhotos.some((photo) => photo.status === "pending");

    if (isLoading) {
        return (
            <View style={styles.container}>
                <Header title="Verificación de identidad" white={true} />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={styles.loadingText}>
                        Cargando estado de verificación...
                    </Text>
                </View>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.container}>
                <Header title="Verificación de identidad" white={true} />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>
                        Error al cargar la información de verificación
                    </Text>
                </View>
            </View>
        );
    }

    if (!vehicle) {
        return (
            <View style={styles.container}>
                <Header title="Verificación de identidad" white={true} />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>
                        No se encontró información del vehículo
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Header title="Verificación de identidad" white={true} />

            <ScrollView style={styles.scrollContainer}>
                {/* Estado general de verificación */}
                <View style={styles.verificationStatus}>
                    <Text style={styles.statusTitle}>Estado de Verificación</Text>

                    {isAllApproved ? (
                        <View style={[styles.statusMessage, styles.successMessage]}>
                            <Text style={styles.successText}>
                                ✅ Todo validado correctamente
                            </Text>
                            <Text style={styles.statusSubtext}>
                                Todas las fotos han sido aprobadas por el administrador
                            </Text>
                        </View>
                    ) : hasRejected ? (
                        <View style={[styles.statusMessage, styles.errorMessage]}>
                            <Text style={styles.errorText}>❌ Verificación rechazada</Text>
                            <Text style={styles.statusSubtext}>
                                Algunas fotos necesitan corrección
                            </Text>
                        </View>
                    ) : hasPending ? (
                        <View style={[styles.statusMessage, styles.warningMessage]}>
                            <Text style={styles.warningText}>⏳ Verificación en proceso</Text>
                            <Text style={styles.statusSubtext}>
                                Tus fotos están siendo revisadas
                            </Text>
                        </View>
                    ) : (
                        <View style={[styles.statusMessage, styles.infoMessage]}>
                            <Text style={styles.infoText}>ℹ️ Sin fotos para verificar</Text>
                            <Text style={styles.statusSubtext}>
                                No hay fotos cargadas para verificar
                            </Text>
                        </View>
                    )}
                </View>

                {/* Información del vehículo */}
                <View style={styles.infoSection}>
                    <Text style={styles.sectionTitle}>Información del Vehículo</Text>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Vehículo:</Text>
                        <Text style={styles.value}>
                            {vehicle.brand} {vehicle.model} {vehicle.year}
                        </Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Placa:</Text>
                        <Text style={styles.value}>{vehicle.plate}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Color:</Text>
                        <Text style={styles.value}>{vehicle.color}</Text>
                    </View>
                </View>

                {/* Fotos y su estado de verificación */}
                <View style={styles.photosSection}>
                    <Text style={styles.sectionTitle}>Fotos del Vehículo</Text>

                    {verifiedPhotos.length > 0 ? (
                        <FlatList
                            data={verifiedPhotos}
                            renderItem={renderPhotoItem}
                            keyExtractor={(item) => item.id}
                            scrollEnabled={false}
                            contentContainerStyle={styles.photosList}
                        />
                    ) : (
                        <View style={styles.noPhotosContainer}>
                            <Text style={styles.noPhotosText}>
                                No hay fotos cargadas para verificar
                            </Text>
                        </View>
                    )}
                </View>

                {/* Instrucciones */}
                {hasRejected && (
                    <View style={styles.instructionsSection}>
                        <Text style={styles.instructionsTitle}>📝 Próximos pasos</Text>
                        <Text style={styles.instructionsText}>
                            • Revisa los comentarios del administrador en las fotos rechazadas
                            {"\n"}• Toma nuevas fotos que cumplan con los requisitos{"\n"}•
                            Sube las fotos corregidas para una nueva verificación
                        </Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollContainer: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: colors.muted,
        textAlign: "center",
    },
    errorContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    verificationStatus: {
        backgroundColor: colors.cardBackground,
        margin: 16,
        padding: 20,
        borderRadius: 12,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    statusTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 16,
        textAlign: "center",
    },
    statusMessage: {
        padding: 16,
        borderRadius: 8,
        alignItems: "center",
    },
    successMessage: {
        backgroundColor: colors.driverLight,
        borderLeftWidth: 4,
        borderLeftColor: colors.success,
    },
    errorMessage: {
        backgroundColor: colors.clientLight,
        borderLeftWidth: 4,
        borderLeftColor: colors.error,
    },
    warningMessage: {
        backgroundColor: colors.lightPurple,
        borderLeftWidth: 4,
        borderLeftColor: colors.warning,
    },
    infoMessage: {
        backgroundColor: colors.lightGray,
        borderLeftWidth: 4,
        borderLeftColor: colors.info,
    },
    successText: {
        fontSize: 16,
        fontWeight: "bold",
        color: colors.success,
        textAlign: "center",
    },
    errorText: {
        fontSize: 16,
        fontWeight: "bold",
        color: colors.error,
        textAlign: "center",
    },
    warningText: {
        fontSize: 16,
        fontWeight: "bold",
        color: colors.warning,
        textAlign: "center",
    },
    infoText: {
        fontSize: 16,
        fontWeight: "bold",
        color: colors.info,
        textAlign: "center",
    },
    statusSubtext: {
        fontSize: 14,
        color: colors.muted,
        textAlign: "center",
        marginTop: 4,
    },
    infoSection: {
        backgroundColor: colors.cardBackground,
        margin: 16,
        padding: 20,
        borderRadius: 12,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    photosSection: {
        backgroundColor: colors.cardBackground,
        margin: 16,
        padding: 20,
        borderRadius: 12,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        paddingBottom: 8,
    },
    infoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.lightGray,
    },
    label: {
        fontSize: 16,
        color: colors.muted,
        fontWeight: "500",
    },
    value: {
        fontSize: 16,
        color: colors.text,
        fontWeight: "600",
    },
    photosList: {
        paddingVertical: 10,
    },
    photoCard: {
        marginBottom: 16,
        borderRadius: 8,
        backgroundColor: colors.lightGray,
        overflow: "hidden",
    },
    photoItem: {
        width: "100%",
        height: 200,
        borderRadius: 8,
    },
    statusBadge: {
        position: "absolute",
        top: 8,
        right: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    statusText: {
        fontSize: 12,
        fontWeight: "bold",
        color: colors.white,
    },
    commentContainer: {
        padding: 12,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    commentLabel: {
        fontSize: 12,
        fontWeight: "bold",
        color: colors.error,
        marginBottom: 4,
    },
    commentText: {
        fontSize: 12,
        color: colors.text,
        fontStyle: "italic",
    },
    noPhotosContainer: {
        padding: 40,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.lightGray,
        borderRadius: 8,
    },
    noPhotosText: {
        fontSize: 16,
        color: colors.muted,
        textAlign: "center",
        fontStyle: "italic",
    },
    instructionsSection: {
        backgroundColor: colors.cardBackground,
        margin: 16,
        padding: 20,
        borderRadius: 12,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    instructionsTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: colors.text,
        marginBottom: 8,
    },
    instructionsText: {
        fontSize: 14,
        color: colors.muted,
        lineHeight: 20,
    },
});
