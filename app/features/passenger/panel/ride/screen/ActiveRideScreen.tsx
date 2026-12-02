import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import {
  FontAwesome,
  Foundation,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Animated,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ModalPoints } from "../components/ModalPoints";
import { ReportDriverModal } from "../components/ModalReport";
import { RateDriverModal } from "../components/RateDriverModal";
import { useActiveRide } from "../hook/useActiveRide";

type ActiveRideScreenProps = {
  tripId?: string;
};

const ActiveRideScreen = ({ tripId }: ActiveRideScreenProps = {}) => {
  const {
    driver,
    vehicle,
    route,
    passenger,
    tripStatus,
    reservationStatus,
    showRateModal,
    fadeAnim,
    handleChat,
    handleCallDriver,
    handleOpenMaps,
    handleCancelRide,
    handleRateDriver,
    handleViewPhotos,
    setShowRateModal,
    statusTrip,
    Reservation,
    refreshTrip,
  } = useActiveRide(tripId);

  const [showReportModal, setShowReportModal] = React.useState(false);
  const [showPickupModal, setShowPickupModal] = React.useState(false);
  const [reportMessage, setReportMessage] = React.useState("");

  const handleReportDriver = () => setShowReportModal(true);
  const handleSubmitReport = () => {
    setShowReportModal(false);
    setReportMessage("");
  };
  const handleShowPickupPoint = () => setShowPickupModal(true);

  return (
    <>
      <StatusBar
        backgroundColor="#7129B8"
        barStyle="light-content"
        translucent={false}
      />

      <View style={styles.container}>
        <Header
          title="Detalles del viaje"
          onBackPress={() => router.push("/(tabs)/mod/passenger/history/history")}
        />

        <Animated.ScrollView
          style={[styles.scrollView, { opacity: fadeAnim }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Header con estado del viaje */}
          <View style={styles.statusHeader}>
            <View style={styles.statusContainer}>
              <View style={styles.statusBadge}>
                <Text style={styles.statusLabel}>Estado del viaje:</Text>
                <Text style={styles.tripStatusText}>{tripStatus ?? "N/A"}</Text>
              </View>
              <View style={styles.statusBadge}>
                <Text style={styles.statusLabel}>Reservación:</Text>
                <Text style={styles.reservationStatusText}>
                  {reservationStatus ?? "N/A"}
                </Text>
              </View>
            </View>
          </View>

          {/* Sección del conductor */}
          <View style={styles.driverSection}>
            <View style={styles.driverHeader}>
              <Image source={{ uri: driver?.avatar }} style={styles.driverAvatar} />
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{driver?.fullName ?? "N/A"}</Text>
                <View style={styles.ratingContainer}>
                  <FontAwesome name="star" size={16} color={colors.warning} />
                  <Text style={styles.ratingText}>{driver?.rating ?? "0"}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.reportButton}
                onPress={handleReportDriver}
              >
                <Foundation name="alert" size={24} color={colors.error} />
              </TouchableOpacity>
            </View>

            <View style={styles.vehicleInfo}>
              <MaterialCommunityIcons
                name="car"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.vehicleText}>
                {vehicle?.model ?? "N/A"} • {vehicle?.plate ?? "N/A"}
              </Text>
            </View>

            {Reservation?.outOfRange && (
              <TouchableOpacity
                style={styles.pickupButton}
                onPress={handleShowPickupPoint}
              >
                <View style={styles.pickupButtonContent}>
                  <View style={styles.pickupIconContainer}>
                    <MaterialIcons
                      name="location-pin"
                      size={20}
                      color={colors.white}
                    />
                  </View>
                  <Text style={styles.pickupButtonText}>Ver punto de espera</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>

          {/* Botones de acción */}
          <View style={styles.actionsSection}>
            <Text style={styles.sectionLabel}>Acciones rápidas</Text>
            <View style={styles.actionsGrid}>
              <TouchableOpacity style={styles.actionItem} onPress={handleChat}>
                <View
                  style={[styles.actionIcon, { backgroundColor: colors.primary + "15" }]}
                >
                  <Ionicons name="chatbubble-ellipses" size={24} color={colors.primary} />
                </View>
                <Text style={styles.actionLabel}>Chat</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionItem} onPress={handleCallDriver}>
                <View
                  style={[styles.actionIcon, { backgroundColor: colors.success + "15" }]}
                >
                  <Ionicons name="call" size={24} color={colors.success} />
                </View>
                <Text style={styles.actionLabel}>Llamar</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionItem} onPress={handleOpenMaps}>
                <View
                  style={[styles.actionIcon, { backgroundColor: colors.info + "15" }]}
                >
                  <MaterialIcons name="map" size={24} color={colors.info} />
                </View>
                <Text style={styles.actionLabel}>Mapa</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionItem} onPress={handleViewPhotos}>
                <View
                  style={[styles.actionIcon, { backgroundColor: colors.secondary + "15" }]}
                >
                  <MaterialIcons name="photo-library" size={24} color={colors.secondary} />
                </View>
                <Text style={styles.actionLabel}>Fotos</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Detalles del viaje */}
          <View style={styles.detailsSection}>
            <Text style={styles.sectionLabel}>Detalles del viaje</Text>

            <View style={styles.routeContainer}>
              <View style={styles.routeLine}>
                <View style={[styles.routeDot, styles.originDot]} />
                <View style={styles.routeLineConnector} />
                <View style={[styles.routeDot, styles.destinationDot]} />
              </View>

              <View style={styles.routeDetails}>
                <View style={styles.routeItem}>
                  <Text style={styles.routeLabel}>Origen</Text>
                  <Text style={styles.routeAddress}>{route?.origin ?? "N/A"}</Text>
                </View>

                <View style={styles.routeSpacer} />

                <View style={styles.routeItem}>
                  <Text style={styles.routeLabel}>Destino</Text>
                  <Text style={styles.routeAddress}>{route?.destination ?? "N/A"}</Text>
                </View>
              </View>
            </View>

            <View style={styles.creditsContainer}>
              <View style={styles.creditItem}>
                <MaterialCommunityIcons
                  name="cash"
                  size={20}
                  color={colors.primary}
                />
                <Text style={styles.creditText}>
                  Tarifa: S/ {Number(passenger?.creditsUsed ?? 0).toFixed(2)}
                </Text>
              </View>
              <View style={styles.creditItem}>
                <MaterialCommunityIcons
                  name="seat"
                  size={20}
                  color={colors.primary}
                />
                <Text style={styles.creditText}>
                  {passenger?.seats ?? 0} asiento
                  {passenger?.seats !== 1 ? "s" : ""}
                </Text>
              </View>
            </View>
          </View>
        </Animated.ScrollView>

        {/* Botones de acción fijos */}
        <View style={styles.footer}>
          {statusTrip === "Available" && (
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancelRide}>
              <MaterialIcons name="cancel" size={20} color={colors.error} />
              <Text style={styles.cancelButtonText}>Cancelar viaje</Text>
            </TouchableOpacity>
          )}

          {statusTrip === "Completed" && (Reservation?.rating ?? 0) === 0 && (
            <TouchableOpacity style={styles.rateButton} onPress={handleRateDriver}>
              <FontAwesome name="star" size={20} color="#000" />
              <Text style={styles.rateButtonText}>Calificar Conductor</Text>
            </TouchableOpacity>
          )}
        </View>

        <RateDriverModal
          visible={showRateModal}
          onClose={() => setShowRateModal(false)}
          reservationId={Reservation?.id ?? ""}
        />
        <ReportDriverModal
          visible={showReportModal}
          onClose={() => setShowReportModal(false)}
          onSubmit={handleSubmitReport}
          reservationId={Reservation?.id ?? ""}
          report={Reservation?.report ?? ""}
        />

        <ModalPoints
          visible={showPickupModal}
          onClose={() => setShowPickupModal(false)}
          route={route}
          reservationId={Reservation?.id ?? ""}
          refreshTrip={refreshTrip}
        />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  statusHeader: {
    padding: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statusContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statusBadge: {
    flex: 1,
    marginHorizontal: 4,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.muted,
    marginBottom: 4,
    textTransform: "uppercase",
  },
  tripStatusText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
  },
  reservationStatusText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  driverSection: {
    backgroundColor: colors.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  driverHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  driverAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 18, // Reducido de 20
    fontWeight: "700",
    color: colors.text,
    marginBottom: 6,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 14, // Reducido de 16
    color: colors.muted,
    marginLeft: 6,
    fontWeight: "500",
  },
  reportButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  reportButtonText: {
    color: colors.error,
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 6,
  },
  vehicleInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.lightPurple,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  vehicleText: {
    fontSize: 14, // Reducido de 16
    color: colors.text,
    marginLeft: 10,
    fontWeight: "500",
  },
  // Nuevos estilos para el botón de punto de recojo
  pickupButton: {
    backgroundColor: colors.primary + "15",
    borderWidth: 1,
    borderColor: colors.primary + "30",
    borderRadius: 12,
    padding: 12,
  },
  pickupButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  pickupIconContainer: {
    backgroundColor: colors.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  pickupButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  actionsSection: {
    backgroundColor: colors.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionItem: {
    alignItems: "center",
    flex: 1,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.text,
    textAlign: "center",
  },
  detailsSection: {
    backgroundColor: colors.white,
    padding: 20,
  },
  routeContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },
  routeLine: {
    alignItems: "center",
    marginRight: 16,
  },
  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  originDot: {
    backgroundColor: colors.success,
  },
  destinationDot: {
    backgroundColor: colors.primary,
  },
  routeLineConnector: {
    width: 2,
    height: 40,
    backgroundColor: colors.border,
    marginVertical: 4,
  },
  routeDetails: {
    flex: 1,
  },
  routeItem: {
    marginBottom: 8,
  },
  routeLabel: {
    fontSize: 14,
    color: colors.muted,
    marginBottom: 4,
    fontWeight: "500",
  },
  routeAddress: {
    fontSize: 14, // Reducido de 16
    color: colors.text,
    lineHeight: 20, // Reducido de 22
  },
  routeSpacer: {
    height: 24,
  },
  creditsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  creditItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.light,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flex: 0.45,
  },
  creditText: {
    fontSize: 14,
    color: colors.text,
    fontWeight: "500",
    marginLeft: 8,
  },
  footer: {
    padding: 20,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  cancelButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: 12,
    padding: 16,
  },
  cancelButtonText: {
    color: colors.error,
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  rateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#facc15",
    borderRadius: 12,
    padding: 16,
  },
  rateButtonText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 16,
    marginLeft: 8,
  },
});

export default ActiveRideScreen;
