import { CurrentTripInterface } from "@/features/mod/dashboard/interfaces/currentTrip.interface";
import { colors } from "@/theme/colors";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface CurrentTripCardProps {
  currentTrip: CurrentTripInterface | null;
  onViewDetails?: () => void;
  onCancel?: () => void;
  onStartTrip?: () => void;
}
// Mapeo de estados al español
const statusMap: Record<NonNullable<CurrentTripInterface["status"]>, string> = {
  Available: "En espera",
  InProgress: "En curso",
  Completed: "Completado",
  Canceled: "Cancelado",
};
const CurrentTripCard = ({
  currentTrip,
  onViewDetails,
  onStartTrip,
}: CurrentTripCardProps) => {
  return (
    <>
      {currentTrip ? (
        <View style={styles.tripCard}>
          {/* Encabezado del viaje */}
          <View style={styles.tripHeader}>
            <View style={styles.tripStatus}>
              <View
                style={[
                  styles.statusIndicator,
                  { backgroundColor: colors.success },
                ]}
              />
              <Text style={styles.statusText}>
                {currentTrip.status ? statusMap[currentTrip.status] : ""}
              </Text>
            </View>
            <Text style={styles.tripId}>#{currentTrip.activeTripsCount}</Text>
          </View>

          {/* Información del viaje */}
          <View style={styles.tripInfo}>
            <View style={styles.locationRow}>
              <View style={styles.locationMarker}>
                <View
                  style={[styles.marker, { backgroundColor: colors.success }]}
                />
                <View style={styles.dotLine} />
                <View
                  style={[styles.marker, { backgroundColor: colors.error }]}
                />
              </View>
              <View style={styles.locationTexts}>
                <Text style={styles.location} numberOfLines={1}>
                  {currentTrip.pickup}
                </Text>
                <Text style={styles.location} numberOfLines={1}>
                  {currentTrip.destination}
                </Text>
              </View>
            </View>

            {/* Estadísticas del viaje */}
            <View style={styles.tripStats}>
              <View style={styles.tripStat}>
                <Ionicons name="people" size={20} color={colors.primary} />
                <Text style={styles.tripStatValue}>
                  {currentTrip.reservedSeats}/{currentTrip.seats}
                </Text>
                <Text style={styles.tripStatLabel}>Pasajeros</Text>
              </View>
              <View style={styles.tripStat}>
                <Ionicons name="cash" size={20} color={colors.primary} />
                <Text style={styles.tripStatValue}>
                  S/ {Number(currentTrip.totalCost ?? 0).toFixed(2)}
                </Text>
                <Text style={styles.tripStatLabel}>Tarifa total</Text>
              </View>
            </View>
          </View>
          {currentTrip.status === "Available" && onStartTrip && (
            <TouchableOpacity
              style={styles.startTripButton}
              onPress={onStartTrip}
            >
              <Ionicons name="play" size={20} color={colors.white} />
              <Text style={styles.startTripText}>Iniciar Viaje</Text>
            </TouchableOpacity>
          )}

          {/* Acciones del viaje */}
          <View style={styles.tripActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.detailsButton]}
              onPress={onViewDetails}
            >
              <Ionicons name="eye" size={18} color={colors.white} />
              <Text style={styles.actionText}>Ver detalles</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.noTripCard}>
          <MaterialCommunityIcons
            name="car-off"
            size={48}
            color={colors.muted}
          />
          <Text style={styles.noTripText}>No hay viajes activos</Text>
          <Text style={styles.noTripSubtext}>
            Espera a que aparezca un nuevo viaje
          </Text>
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  tripCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginTop: 10,
  },
  tripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18, // Aumentado el espacio
    paddingBottom: 14, // Aumentado el espacio
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tripStatus: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10, // Aumentado el espacio
  },
  statusText: {
    fontSize: 15, // Ligeramente más grande
    fontWeight: "600",
    color: colors.text,
  },
  tripId: {
    fontSize: 13, // Ligeramente más grande
    color: colors.muted,
    fontWeight: "500",
  },
  tripInfo: {
    marginBottom: 18, // Aumentado el espacio
  },
  locationRow: {
    flexDirection: "row",
    marginBottom: 22, // Aumentado el espacio
  },
  locationMarker: {
    alignItems: "center",
    marginRight: 14, // Aumentado el espacio
  },
  marker: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  dotLine: {
    width: 2,
    height: 24, // Aumentada la altura para más separación
    backgroundColor: colors.border,
    marginVertical: 3, // Aumentado el espacio
  },
  locationTexts: {
    flex: 1,
  },
  location: {
    fontSize: 15, // Ligeramente más grande
    color: colors.text,
    marginBottom: 10, // Aumentado el espacio
    lineHeight: 20, // Mejor espaciado entre líneas
  },
  tripStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 12, // Aumentado el espacio
  },
  tripStat: {
    alignItems: "center",
    minWidth: 80, // Ancho mínimo para evitar apretar
  },
  tripStatValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginTop: 6, // Aumentado el espacio
    marginBottom: 3,
  },
  tripStatLabel: {
    fontSize: 12,
    color: colors.muted,
  },
  tripActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18, // Aumentado el espacio
    paddingVertical: 12, // Aumentado el espacio
    borderRadius: 20,
    backgroundColor: colors.primary,
    flex: 1,
    marginRight: 14, // Aumentado el espacio
    justifyContent: "center",
    gap: 8, // Aumentado el espacio entre icono y texto
  },
  secondaryActions: {
    flexDirection: "row",
    gap: 10, // Aumentado el espacio entre botones
  },
  iconButton: {
    width: 44, // Aumentado el tamaño
    height: 44, // Aumentado el tamaño
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  actionText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
  noTripCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noTripText: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.muted,
    marginTop: 16,
    marginBottom: 4,
  },
  noTripSubtext: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
  },

  actionButton: {
    justifyContent: "center",
    alignItems: "center",
  },

  startTripButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.success,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  startTripText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
});

export default CurrentTripCard;
