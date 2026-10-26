import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import {
    ActivityIndicator,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useDriverMe } from "../hooks/useDriverMe";
import { Vehicles } from "../types/types.vehicle";


export default function VehicleInfoScreen() {
    const { data: driverData, isLoading, error } = useDriverMe();  

    const getMainVehicle = (): Vehicles | null => {
        if (!driverData?.driverProfile?.vehicles?.length) return null;
        return driverData.driverProfile.vehicles[0];
    };

    const vehicle = getMainVehicle();

    const renderPhotoItem = ({
        item,
    }: {
        item: { id: string; url: string; description: string | null };
    }) => (
        <Image
            source={{ uri: item.url }}
            style={styles.photoItem}
            resizeMode="cover"
        />
    );

    const renderNoPhotos = () => (
        <View style={styles.noPhotosContainer}>
            <Text style={styles.noPhotosText}>Sin foto</Text>
        </View>
    );

    if (isLoading) {
        return (
            <View style={styles.container}>
                <Header title="Información del vehículo" white={true} />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={styles.loadingText}>
                        Cargando información del vehículo...
                    </Text>
                </View>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.container}>
                <Header title="Información del vehículo" white={true} />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>
                        Error al cargar la información del vehículo
                    </Text>
                </View>
            </View>
        );
    }

    if (!vehicle) {
        return (
            <View style={styles.container}>
                <Header title="Información del vehículo" white={true} />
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
            <Header title="Información del vehículo" white={true} />

            <ScrollView style={styles.scrollContainer}>
                {/* Sección de información básica */}
                <View style={styles.infoSection}>
                    <Text style={styles.sectionTitle}>Información General</Text>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Placa:</Text>
                        <Text style={styles.value}>{vehicle.plate}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Marca:</Text>
                        <Text style={styles.value}>{vehicle.brand}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Modelo:</Text>
                        <Text style={styles.value}>{vehicle.model}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Año:</Text>
                        <Text style={styles.value}>{vehicle.year}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Color:</Text>
                        <View style={styles.colorContainer}>
                            <Text style={styles.value}>{vehicle.color}</Text>
                        </View>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Tipo:</Text>
                        <Text style={styles.value}>{vehicle.type}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Asientos:</Text>
                        <Text style={styles.value}>{vehicle.seats}</Text>
                    </View>

                    {vehicle.floors && (
                        <View style={styles.infoRow}>
                            <Text style={styles.label}>Pisos:</Text>
                            <Text style={styles.value}>{vehicle.floors}</Text>
                        </View>
                    )}
                </View>

                {/* Sección de fotos */}
                <View style={styles.photosSection}>
                    <Text style={styles.sectionTitle}>Fotos del Vehículo</Text>

                    {vehicle.photos && vehicle.photos.length > 0 ? (
                        <>
                            <FlatList
                                data={vehicle.photos}
                                renderItem={renderPhotoItem}
                                keyExtractor={(item) => item.id}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.photosList}
                                snapToAlignment="center"
                                decelerationRate="fast"
                            />
                            <Text style={styles.photosCount}>
                                {vehicle.photos.length}{" "}
                                {vehicle.photos.length === 1
                                    ? "foto disponible"
                                    : "fotos disponibles"}
                            </Text>
                        </>
                    ) : (
                        renderNoPhotos()
                    )}
                </View>

                {/* Información del conductor */}
                <View style={styles.infoSection}>
                    <Text style={styles.sectionTitle}>Información del Conductor</Text>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Conductor:</Text>
                        <Text style={styles.value}>
                            {driverData?.first_name} {driverData?.last_name}
                        </Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Calificación:</Text>
                        <Text style={styles.value}>
                            ⭐ {driverData?.starRating?.toFixed(1) || "N/A"}
                        </Text>
                    </View>

                    {driverData?.driverProfile?.driverScore && (
                        <View style={styles.infoRow}>
                            <Text style={styles.label}>Puntaje:</Text>
                            <Text style={styles.value}>
                                {driverData.driverProfile.driverScore.currentScore}
                            </Text>
                        </View>
                    )}
                </View>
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
    errorText: {
        fontSize: 16,
        color: colors.error,
        textAlign: "center",
    },
    infoSection: {
        backgroundColor: colors.cardBackground,
        margin: 16,
        padding: 20,
        borderRadius: 12,
        shadowColor: colors.black,
        shadowOffset: {
            width: 0,
            height: 2,
        },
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
        shadowOffset: {
            width: 0,
            height: 2,
        },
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
    colorContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    colorIndicator: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.border,
    },
    photosList: {
        paddingVertical: 10,
    },
    photoItem: {
        width: 280,
        height: 180,
        borderRadius: 8,
        marginRight: 12,
    },
    photosCount: {
        fontSize: 14,
        color: colors.muted,
        textAlign: "center",
        marginTop: 12,
        fontStyle: "italic",
    },
    noPhotosContainer: {
        height: 180,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: colors.lightGray,
        borderRadius: 8,
        marginVertical: 10,
    },
    noPhotosText: {
        fontSize: 16,
        color: colors.muted,
        fontStyle: "italic",
    },
});
