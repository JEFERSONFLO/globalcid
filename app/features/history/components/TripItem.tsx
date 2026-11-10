import { colors } from "@/theme/colors";
import { router } from "expo-router";
import React from "react";
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { HistoryItem } from "../interface/history.interface";

interface TripItemProps {
  item: HistoryItem;
}

const TripItem = ({ item }: TripItemProps) => {
  const avatarUri = item?.trip?.driver?.user?.avatar
    ? { uri: item.trip.driver.avatar }
    : { uri: "https://avatars.githubusercontent.com/u/50824688" };

  // Función para reservation status
  const getReservationStatusText = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "Activo";
      case "COMPLETED":
        return "Completado";
      case "UNUSED":
        return "No usado";
      case "CANCELED":
        return "Cancelado";
      case "REJECTED":
        return "Rechazado";
      default:
        return status;
    }
  };

  const getReservationStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return colors.info;
      case "COMPLETED":
        return colors.success;
      case "UNUSED":
        return colors.warning;
      case "CANCELED":
        return colors.error;
      case "REJECTED":
        return colors.gray;
      default:
        return colors.gray;
    }
  };

  // Función para trip status
  const getTripStatusText = (status: string) => {
    switch (status) {
      case "Completed":
        return "Viaje Completado";
      case "Canceled":
        return "Viaje Cancelado";
      case "InProgress":
        return "En progreso";
      case "Available":
        return "Disponible";
      default:
        return status;
    }
  };

  const getTripStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return colors.success;
      case "Canceled":
        return colors.error;
      case "InProgress":
        return colors.info;
      case "Available":
        return colors.warning;
      default:
        return colors.gray;
    }
  };

  const isCancelled = item.status === "CANCELED" || item.status === "REJECTED";
  const details = () => {
    router.replace({
      pathname: "/passenger/panel/ride/ActiveRide",
      params: {
        tripId: item.id,
      },
    });
  }; const vehicle = item?.trip?.driver?.vehicles?.[0];

  return (
    <TouchableOpacity
      style={[styles.tripCard, isCancelled && styles.cancelledTrip]}
      activeOpacity={0.8}
      onPress={details}
    >
      {/* Header con estado principal */}
      <View style={styles.cardHeader}>
        <View style={styles.statusContainer}>
          {item.trip.status && (
            <View
              style={[
                styles.primaryStatusBadge,
                { backgroundColor: getTripStatusColor(item.trip.status) },
              ]}
            >
              <Text style={styles.primaryStatusText}>
                {getTripStatusText(item.trip.status)}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.statusContainer}>
          <View style={[styles.primaryStatusBadge]}>
            <Text style={styles.textRating}>
              ⭐ {item.ratingReservation ?? 0} estrellas
            </Text>
          </View>
        </View>
      </View>

      {/* Información del conductor */}
      <View style={styles.driverInfo}>
        <View style={styles.avatarContainer}>
          <ImageBackground
            source={avatarUri}
            style={styles.avatar}
            imageStyle={{ borderRadius: 25 }}
          />
        </View>
        <View style={styles.driverDetails}>
          <Text
            style={[styles.driverName, isCancelled && styles.cancelledText]}
          >
            {item.trip.driver.alias}
          </Text>
          <View style={styles.driverMeta}>
            <View style={styles.ratingContainer}>
              <Text style={styles.ratingText}>
                ⭐ {item.trip.driver.driverScore.stars}
              </Text>
            </View>
            <Text style={styles.carText}>
              {vehicle ? `${vehicle.brand ?? ""} ${vehicle.model ?? ""}` : ""}
            </Text>
          </View>
        </View>

      </View>

      {/* Ruta */}
      <View style={styles.routeSection}>
        <View style={styles.routeContainer}>
          <View style={styles.routeIndicator}>
            <View style={styles.routeDot} />
            <View style={styles.routeLine} />
            <View style={[styles.routeDot, styles.routeDotDestination]} />
          </View>
          <View style={styles.routeDetails}>
            <Text
              style={[styles.routeText, isCancelled && styles.cancelledText]}
              numberOfLines={1}
            >
              <Text style={styles.routeLabel}>Desde: </Text>
              {item.route.origin}
            </Text>
            <Text
              style={[styles.routeText, isCancelled && styles.cancelledText]}
              numberOfLines={1}
            >
              <Text style={styles.routeLabel}>Hasta: </Text>
              {item.route.destination}
            </Text>
          </View>
        </View>
      </View>

      {/* Información del viaje */}
      <View style={styles.tripFooter}>
        <View style={styles.costContainer}>
          <Text style={styles.costLabel}>Tarifa:</Text>
          <Text style={styles.costValue}>
            S/ {Number(item.totalCost ?? item.trip.creditsUsed ?? 0).toFixed(2)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  tripCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: colors.black,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelledTrip: {
    backgroundColor: colors.light,
    borderLeftWidth: 4,
    borderLeftColor: colors.error,
  },
  cardHeader: {
    marginBottom: 12,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statusContainer: {
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  primaryStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 120,
  },
  primaryStatusText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  textRating: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },
  driverInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.light,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    borderWidth: 2,
    borderColor: colors.lightPurple,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
  },
  driverDetails: {
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 4,
  },
  driverMeta: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  ratingContainer: {
    marginRight: 12,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.dark,
  },
  carText: {
    fontSize: 13,
    color: colors.muted,
    fontWeight: "500",
  },
  reservationStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  reservationStatusText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
  },
  routeSection: {
    marginBottom: 16,
  },
  routeContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  routeIndicator: {
    alignItems: "center",
    marginRight: 12,
    width: 20,
  },
  routeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  routeDotDestination: {
    backgroundColor: colors.error,
  },
  routeLine: {
    width: 2,
    height: 24,
    backgroundColor: colors.lightPurple,
    marginVertical: 2,
  },
  routeDetails: {
    flex: 1,
  },
  routeText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 6,
    lineHeight: 20,
  },
  routeLabel: {
    fontWeight: "600",
    color: colors.dark,
  },
  tripFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  costContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  costLabel: {
    fontSize: 14,
    color: colors.muted,
    fontWeight: "500",
    marginRight: 6,
  },
  costValue: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primary,
  },
  cancelledText: {
    color: colors.gray,
    opacity: 0.8,
  },
});

export default TripItem;
