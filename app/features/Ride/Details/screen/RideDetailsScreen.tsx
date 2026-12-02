import Header from "@/components/Header";
import { useDriver } from "@/features/Driver/detailsDriver/hooks/useDriver";
import ActiveRideScreen from "@/features/passenger/panel/ride/screen/ActiveRideScreen";
import { api } from "@/services/axiosInstance";
import { getToken } from "@/services/asyncStorageService";
import { colors } from "@/theme/colors";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Image,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useStatusReservation } from "../hooks/useStatusReservation";
import { styles } from "../styles/styles";

type RideStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "DENIED";
const VALID_STATUSES: RideStatus[] = [
  "PENDING",
  "ACCEPTED",
  "REJECTED",
  "DENIED",
];

const asParam = (value: string | string[] | undefined) =>
  typeof value === "string" && value.trim().length > 0 ? value : undefined;

const parseSeatCount = (value: string | string[] | undefined) => {
  if (typeof value !== "string") return undefined;

  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.length : undefined;
  } catch {
    return undefined;
  }
};

export default function RideDetailsScreen() {
  const router = useRouter();
  const {
    driver: driverIdParam,
    origin,
    destination,
    seats,
    vehicleId,
    credits,
    reservationId: reservationIdParam,
    expiresAt: expiresAtParam,
  } = useLocalSearchParams();

  const driverId = asParam(driverIdParam);
  const reservationId = asParam(reservationIdParam);
  const originParam = asParam(origin);
  const destinationParam = asParam(destination);
  const vehicleIdParam = asParam(vehicleId);
  const requestedSeatCount = parseSeatCount(seats);

  const { driver, loading: driverLoading } = useDriver(driverId ?? "");
  const { status: socketStatus, tripId: socketTripId } =
    useStatusReservation(reservationId);
  const [serverStatus, setServerStatus] = useState<RideStatus>("PENDING");
  const [serverTripId, setServerTripId] = useState<string | null>(null);
  const [serverExpiresAt, setServerExpiresAt] = useState<string>();
  const [statusError, setStatusError] = useState(false);

  const expiresAt = serverExpiresAt ?? asParam(expiresAtParam);
  const deadline = expiresAt ? Date.parse(expiresAt) : Number.NaN;
  const [remainingSeconds, setRemainingSeconds] = useState<number | undefined>(
    () =>
      Number.isFinite(deadline)
        ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
        : undefined,
  );

  useEffect(() => {
    if (!Number.isFinite(deadline)) return;

    const updateCountdown = () => {
      setRemainingSeconds(
        Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
      );
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  useEffect(() => {
    if (!reservationId) return;

    let active = true;

    const loadStatus = async () => {
      try {
        const token = await getToken();
        const response = await api.get(
          `/reservations/${encodeURIComponent(reservationId)}/status`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        if (!active) return;

        const nextStatus = response.data?.status;
        if (VALID_STATUSES.includes(nextStatus)) {
          setServerStatus(nextStatus);
        }
        setServerTripId(response.data?.tripId ?? null);
        if (typeof response.data?.expiresAt === "string") {
          setServerExpiresAt(response.data.expiresAt);
        }
        setStatusError(false);
      } catch {
        if (active) setStatusError(true);
      }
    };

    void loadStatus();

    const appStateSubscription = AppState.addEventListener(
      "change",
      (state) => {
        if (state === "active") void loadStatus();
      },
    );

    const expirationCheck = Number.isFinite(deadline)
      ? setTimeout(
          () => void loadStatus(),
          Math.max(0, deadline - Date.now()) + 3000,
        )
      : undefined;

    return () => {
      active = false;
      appStateSubscription.remove();
      if (expirationCheck) clearTimeout(expirationCheck);
    };
  }, [deadline, reservationId]);

  const rideStatus = VALID_STATUSES.includes(socketStatus as RideStatus)
    ? (socketStatus as RideStatus)
    : serverStatus;
  const acceptedTripId = socketTripId ?? serverTripId;

  const vehicle = useMemo(
    () =>
      driver?.vehicles?.find((item) => item.id === vehicleIdParam) ??
      driver?.vehicles?.[0],
    [driver, vehicleIdParam],
  );

  if (rideStatus === "ACCEPTED" && acceptedTripId) {
    return <ActiveRideScreen tripId={acceptedTripId} />;
  }

  const isPending = rideStatus === "PENDING";
  const isRejected = rideStatus === "REJECTED";
  const isDenied = rideStatus === "DENIED";
  const waitingExpired = isPending && remainingSeconds === 0;
  const knownCredits = asParam(credits);

  if (isPending) {
    const driverDetailsAvailable =
      Boolean(driver?.alias) ||
      Boolean(driver?.avatar) ||
      Boolean(vehicle?.model) ||
      Boolean(vehicle?.plate) ||
      driverLoading;

    return (
      <View style={styles.waitStandaloneContainer}>
        <StatusBar
          backgroundColor={colors.primary}
          barStyle="light-content"
          translucent={false}
        />
        <Header
          title="Solicitar viaje"
          onBackPress={() => router.back()}
        />

        <ScrollView
          contentContainerStyle={styles.waitStandaloneScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.waitIllustration}>
            <View style={styles.waitIllustrationCircleLarge} />
            <View style={styles.waitIllustrationCircleSmall} />
            <Ionicons
              name="location"
              size={62}
              color={colors.primary}
              style={styles.waitIllustrationPin}
            />
            <MaterialCommunityIcons
              name="car-side"
              size={86}
              color={colors.secondary}
              style={styles.waitIllustrationCar}
            />
            <View style={styles.waitIllustrationRoad} />
          </View>

          <View style={styles.waitStandaloneCard}>
            <View style={styles.waitCircularTimer}>
              <View
                style={[
                  styles.waitCircularTimerProgress,
                ]}
              />
              <View style={styles.waitCircularTimerContent}>
                <Text style={styles.waitCircularTimerValue}>
                  {remainingSeconds ?? "—"}
                </Text>
                <Text style={styles.waitCircularTimerLabel}>segundos</Text>
              </View>
            </View>

            <Text style={styles.waitStandaloneTitle}>
              {waitingExpired
                ? "Comprobando la respuesta del conductor"
                : "Esperando respuesta del conductor"}
            </Text>

            <View style={styles.waitStandaloneStatus}>
              <Ionicons
                name="time-outline"
                size={21}
                color={colors.primary}
              />
              <Text style={styles.waitStandaloneStatusText}>En espera</Text>
            </View>

            <Text style={styles.waitStandaloneMessage}>
              Estamos contactando al conductor asignado. Te avisaremos en
              cuanto acepte el viaje.
            </Text>

            {statusError && (
              <Text style={styles.waitStandaloneNotice}>
                No se pudo actualizar el estado. Se comprobará al volver a la
                aplicación.
              </Text>
            )}

            {driverDetailsAvailable && (
              <View style={styles.waitStandaloneDriverCard}>
                {driver?.avatar ? (
                  <Image
                    source={{ uri: driver.avatar }}
                    style={styles.waitStandaloneAvatar}
                  />
                ) : (
                  <View
                    style={[
                      styles.waitStandaloneAvatar,
                      styles.waitStandaloneAvatarPlaceholder,
                    ]}
                  >
                    {driverLoading ? (
                      <ActivityIndicator color={colors.primary} />
                    ) : (
                      <Ionicons
                        name="person-outline"
                        size={28}
                        color={colors.primary}
                      />
                    )}
                  </View>
                )}

                <View style={styles.waitStandaloneDriverDetails}>
                  {driver?.alias && (
                    <Text style={styles.waitStandaloneDriverName}>
                      {driver.alias}
                    </Text>
                  )}
                  {driver?.driverScore?.currentScore !== undefined && (
                    <Text style={styles.waitStandaloneDriverMeta}>
                      ★ {driver.driverScore.currentScore}
                    </Text>
                  )}
                  {(vehicle?.model || vehicle?.plate) && (
                    <Text style={styles.waitStandaloneDriverMeta}>
                      {[vehicle.model, vehicle.plate]
                        .filter(Boolean)
                        .join(" · ")}
                    </Text>
                  )}
                </View>

                <View style={styles.waitStandaloneVehicleIcon}>
                  <MaterialCommunityIcons
                    name="car-outline"
                    size={28}
                    color={colors.primary}
                  />
                </View>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.waitExitButton}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Volver sin cancelar la solicitud"
          >
            <Text style={styles.waitExitButtonText}>Volver</Text>
          </TouchableOpacity>

          <Text style={styles.waitExitNotice}>
            Volver solo cierra esta vista; no cancela la solicitud en el
            servidor.
          </Text>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.waitContainer}>
      <StatusBar
        backgroundColor={colors.primary}
        barStyle="light-content"
        translucent={false}
      />
      <Header
        title="Detalles del viaje"
        onBackPress={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={styles.waitScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.waitCard}>
          <View style={styles.waitHeading}>
            <View style={styles.waitIconCircle}>
              <Ionicons
                name={
                  isPending
                    ? "hourglass-outline"
                    : isRejected || isDenied
                      ? "close-circle-outline"
                      : "information-circle-outline"
                }
                size={28}
                color={isPending ? colors.primary : colors.error}
              />
            </View>
            <View style={styles.waitHeadingText}>
              <Text style={styles.waitTitle}>
                {isPending
                  ? waitingExpired
                    ? "Comprobando la respuesta del conductor"
                    : "Esperando respuesta del conductor"
                  : isRejected
                    ? "Solicitud rechazada"
                    : "Tiempo de respuesta agotado"}
              </Text>
              <Text style={styles.waitSubtitle}>
                {isPending
                  ? "Te avisaremos en cuanto el conductor responda."
                  : "La solicitud no fue confirmada."}
              </Text>
            </View>
          </View>

          <View style={styles.waitStatusRow}>
            <View
              style={[
                styles.waitStatusPill,
                !isPending && styles.waitStatusPillError,
              ]}
            >
              {isPending && (
                <ActivityIndicator size="small" color={colors.primary} />
              )}
              <Text
                style={[
                  styles.waitStatusPillText,
                  !isPending && styles.waitStatusPillTextError,
                ]}
              >
                {isPending
                  ? "En espera"
                  : isRejected
                    ? "Rechazado"
                    : "Tiempo agotado"}
              </Text>
            </View>

            {isPending && remainingSeconds !== undefined && (
              <View style={styles.waitTimerPill}>
                <Ionicons
                  name="time-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text style={styles.waitTimerText}>
                  {remainingSeconds} s
                </Text>
              </View>
            )}
          </View>

          {statusError && (
            <Text style={styles.waitNotice}>
              No se pudo actualizar el estado. Se comprobará al volver a la
              aplicación.
            </Text>
          )}
        </View>

        <View style={styles.waitCard}>
          <Text style={styles.waitSectionTitle}>Conductor asignado</Text>
          <View style={styles.waitDriverRow}>
            {driver?.avatar ? (
              <Image
                source={{ uri: driver.avatar }}
                style={styles.waitAvatar}
              />
            ) : (
              <View
                style={[styles.waitAvatar, styles.waitAvatarPlaceholder]}
              >
                {driverLoading ? (
                  <ActivityIndicator color={colors.primary} />
                ) : (
                  <Ionicons
                    name="person-outline"
                    size={30}
                    color={colors.primary}
                  />
                )}
              </View>
            )}

            <View style={styles.waitDriverText}>
              {driver?.alias && (
                <Text style={styles.waitDriverName}>{driver.alias}</Text>
              )}
              {driver?.driverScore?.currentScore !== undefined && (
                <Text style={styles.waitDriverMeta}>
                  ★ {driver.driverScore.currentScore}
                </Text>
              )}
              {(vehicle?.model || vehicle?.plate) && (
                <Text style={styles.waitDriverMeta}>
                  {[vehicle.model, vehicle.plate]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              )}
              {!driver && !driverLoading && (
                <Text style={styles.waitDriverMeta}>
                  La información se cargará cuando esté disponible.
                </Text>
              )}
            </View>
          </View>
        </View>

        {(originParam || destinationParam) && (
          <View style={styles.waitCard}>
            <Text style={styles.waitSectionTitle}>Ruta del viaje</Text>

            {originParam && (
              <View style={styles.waitRouteRow}>
                <Ionicons
                  name="ellipse"
                  color={colors.success}
                  size={13}
                />
                <View style={styles.waitRouteText}>
                  <Text style={styles.waitFieldLabel}>Origen</Text>
                  <Text style={styles.waitFieldValue}>{originParam}</Text>
                </View>
              </View>
            )}

            {destinationParam && (
              <View style={styles.waitRouteRow}>
                <Ionicons
                  name="ellipse-outline"
                  color={colors.primary}
                  size={15}
                />
                <View style={styles.waitRouteText}>
                  <Text style={styles.waitFieldLabel}>Destino</Text>
                  <Text style={styles.waitFieldValue}>
                    {destinationParam}
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        {(requestedSeatCount !== undefined || knownCredits) && (
          <View style={styles.waitCard}>
            <Text style={styles.waitSectionTitle}>Resumen de solicitud</Text>
            <View style={styles.waitSummaryGrid}>
              {requestedSeatCount !== undefined && (
                <View style={styles.waitSummaryItem}>
                  <MaterialCommunityIcons
                    name="seat-passenger"
                    size={22}
                    color={colors.primary}
                  />
                  <Text style={styles.waitFieldLabel}>Asientos</Text>
                  <Text style={styles.waitFieldValue}>
                    {requestedSeatCount}
                  </Text>
                </View>
              )}
              {knownCredits && (
                <View style={styles.waitSummaryItem}>
                  <MaterialCommunityIcons
                    name="cash"
                    size={22}
                    color={colors.primary}
                  />
                  <Text style={styles.waitFieldLabel}>Tarifa</Text>
                  <Text style={styles.waitFieldValue}>
                    S/ {knownCredits}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        {isPending && (
          <Text style={styles.waitFootnote}>
            La reserva solo se confirmará cuando el conductor acepte. El
            contador no confirma ni cancela la solicitud por sí solo.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}
