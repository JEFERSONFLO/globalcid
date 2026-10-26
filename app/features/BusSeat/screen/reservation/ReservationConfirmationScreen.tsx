// GLOBALCID_RESERVATION_CONFIRMATION_UI_V10_6
import { colors } from "@/theme/colors";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Armchair,
  BusFront,
  CalendarDays,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from "lucide-react-native";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useBusReservation } from "../../hook/useSeats";
import type { ConfirmReservationDto } from "../../services/Reservation.service";

type Param = string | string[] | undefined;

const valueOf = (param: Param): string =>
  Array.isArray(param) ? param[0] ?? "" : param ?? "";

const listOf = (param: Param): string[] =>
  (Array.isArray(param) ? param : typeof param === "string" ? param.split(",") : [])
    .map((part) => part.trim())
    .filter(Boolean);

const money = (amount: number): string => `S/ ${amount.toFixed(2)}`;

const formatDuration = (raw: string): string => {
  const num = Number(raw);
  if (!raw) return "Duración no disponible";
  if (!Number.isFinite(num) || num < 0) return raw;
  const hours = Math.floor(num / 60);
  const minutes = Math.round(num % 60);
  if (hours && minutes) return `${hours} h ${minutes} min`;
  if (hours) return `${hours} h`;
  return `${minutes} min`;
};

const formatDate = (raw: string): string => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!match) return raw || "Sin fecha";
  const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const month = Number(match[2]) - 1;
  if (month < 0 || month > 11) return raw;
  return `${Number(match[3])} ${months[month]} ${match[1]}`;
};

export default function ReservationConfirmationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { mutate: confirmReservation, isPending } = useBusReservation();

  const seatIds = listOf(params.seatIds);
  const seatNames = listOf(params.seatNames);
  const busId = valueOf(params.busId);
  const idRoute = valueOf(params.idRoute);
  const busAvailabilityId = valueOf(params.busAvailabilityId);
  const origin = valueOf(params.origin) || "Origen";
  const destination = valueOf(params.destination) || "Destino";
  const date = valueOf(params.date);
  const departureTime = valueOf(params.departureTime) || "--:--";
  const arrivalTime = valueOf(params.arrivalTime) || "--:--";
  const busName = valueOf(params.busName) || "Autobús seleccionado";
  const durationMinutes = valueOf(params.durationMinutes);
  const rawPrice = valueOf(params.price);
  const seatPrice = Number(rawPrice);
  const hasValidPrice = rawPrice.trim() !== "" && Number.isFinite(seatPrice) && seatPrice >= 0;
  const seatCount = seatIds.length || seatNames.length;
  const totalPrice = seatPrice * seatCount;
  const ready = Boolean(busId && idRoute && busAvailabilityId && seatIds.length > 0 && hasValidPrice);

  const handleConfirm = () => {
    if (isPending) return;
    if (!ready) {
      Alert.alert("Datos incompletos", "No se pudo verificar la selección. Regresa a los asientos e inténtalo nuevamente.");
      return;
    }

    const reservationData: ConfirmReservationDto = {
      busId,
      idRoute,
      seatIds: seatIds.join(","),
      busAvailabilityId,
    };

    confirmReservation(reservationData, {
      onSuccess: (result) => {
        const checkoutUrl = result?.checkoutUrl;
        if (typeof checkoutUrl !== "string" || !/^https?:\/\//i.test(checkoutUrl)) {
          Alert.alert("No se pudo iniciar el pago", "La plataforma no recibió un enlace de pago válido. Inténtalo nuevamente.");
          return;
        }
        void Linking.openURL(checkoutUrl).catch(() => {
          Alert.alert("No se pudo abrir el pago", "Inténtalo nuevamente para continuar con el pago de tus asientos.");
        });
      },
      onError: () => {
        Alert.alert("No pudimos continuar", "Revisa tu conexión o vuelve a intentarlo en unos momentos.");
      },
    });
  };

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Volver a seleccionar asientos"
          style={styles.backButton}
          onPress={() => router.back()}
          disabled={isPending}
        >
          <ArrowLeft size={21} color={colors.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Revisar reserva</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <Text style={styles.introTitle}>Ya casi tienes tus asientos</Text>
          <Text style={styles.introSubtitle}>Verifica tu viaje antes de continuar con el pago.</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeading}>
            <MapPin size={18} color={colors.primary} />
            <Text style={styles.cardTitle}>Tu viaje</Text>
          </View>

          <Text style={styles.routeTitle}>{origin} <Text style={styles.routeArrow}>→</Text> {destination}</Text>
          <View style={styles.tripMetaRow}>
            <CalendarDays size={15} color={colors.primary} />
            <Text style={styles.tripMetaText}>{formatDate(date)}</Text>
            <View style={styles.metaDot} />
            <BusFront size={15} color={colors.primary} />
            <Text style={[styles.tripMetaText, styles.flexText]} numberOfLines={1}>{busName}</Text>
          </View>

          <View style={styles.schedule}>
            <View style={styles.timeSide}>
              <Text style={styles.timeLabel}>SALIDA</Text>
              <Text style={styles.timeValue}>{departureTime}</Text>
            </View>
            <View style={styles.durationBlock}>
              <Text style={styles.durationText}>{formatDuration(durationMinutes)}</Text>
              <View style={styles.timeline}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineLine} />
                <View style={styles.timelineDot} />
              </View>
            </View>
            <View style={[styles.timeSide, styles.endTime]}>
              <Text style={styles.timeLabel}>LLEGADA</Text>
              <Text style={styles.timeValue}>{arrivalTime}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeading}>
            <Armchair size={19} color={colors.primary} />
            <Text style={styles.cardTitle}>Asientos seleccionados</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{seatCount}</Text>
            </View>
          </View>
          <View style={styles.seatChipRow}>
            {seatNames.length ? seatNames.map((seat, index) => (
              <View key={`${seat}-${index}`} style={styles.seatChip}>
                <Text style={styles.seatChipText}>Asiento {seat}</Text>
              </View>
            )) : <Text style={styles.helperText}>No se recibieron los nombres de los asientos.</Text>}
          </View>
          <Text style={styles.helperText}>Estos son los asientos que estás por reservar.</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeading}>
            <CheckCircle2 size={18} color={colors.primary} />
            <Text style={styles.cardTitle}>Detalle del pago</Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>{seatCount} {seatCount === 1 ? "asiento" : "asientos"} × {hasValidPrice ? money(seatPrice) : "—"}</Text>
            <Text style={styles.breakdownValue}>{hasValidPrice ? money(totalPrice) : "—"}</Text>
          </View>
          <View style={styles.totalDivider} />
          <View style={styles.breakdownRow}>
            <Text style={styles.totalLabel}>Total a pagar</Text>
            <Text style={styles.totalValue}>{hasValidPrice ? money(totalPrice) : "—"}</Text>
          </View>
        </View>

        <View style={styles.noteCard}>
          <ShieldCheck size={19} color={colors.primary} />
          <View style={styles.noteContent}>
            <Text style={styles.noteTitle}>Antes de continuar</Text>
            <Text style={styles.noteText}>
              Tu reserva estará sujeta a la confirmación del pago. Ten tu identificación disponible para el viaje y revisa las indicaciones del operador.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerPriceRow}>
          <View>
            <Text style={styles.footerCaption}>Total por {seatCount} {seatCount === 1 ? "asiento" : "asientos"}</Text>
            <Text style={styles.footerPrice}>{hasValidPrice ? money(totalPrice) : "—"}</Text>
          </View>
          <Text style={styles.footerNote}>Siguiente: pago</Text>
        </View>
        <TouchableOpacity
          style={[styles.payButton, (!ready || isPending) && styles.payButtonDisabled]}
          accessibilityRole="button"
          accessibilityLabel="Continuar al pago"
          accessibilityState={{ disabled: !ready || isPending, busy: isPending }}
          onPress={handleConfirm}
          disabled={!ready || isPending}
          activeOpacity={0.85}
        >
          {isPending ? <ActivityIndicator size="small" color={colors.white} /> : <Text style={styles.payButtonText}>Continuar al pago</Text>}
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.editSelectionButton}
          onPress={() => router.back()}
          disabled={isPending}
        >
          <Text style={styles.editSelectionText}>Modificar asientos</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.light },
  header: { height: 62, backgroundColor: colors.white, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: colors.lightPurple },
  backButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.light, justifyContent: "center", alignItems: "center" },
  headerTitle: { fontSize: 17, fontWeight: "800", color: colors.dark },
  headerPlaceholder: { width: 44 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 24, gap: 14 },
  intro: { marginBottom: 2 },
  introTitle: { color: colors.dark, fontSize: 22, lineHeight: 28, fontWeight: "800" },
  introSubtitle: { color: colors.muted, fontSize: 14, marginTop: 5, lineHeight: 20 },
  card: { backgroundColor: colors.white, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: colors.lightPurple },
  cardHeading: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 16 },
  cardTitle: { color: colors.dark, fontSize: 16, fontWeight: "800", flexShrink: 1 },
  routeTitle: { fontSize: 23, lineHeight: 29, color: colors.dark, fontWeight: "800" },
  routeArrow: { color: colors.primary },
  tripMetaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 11 },
  tripMetaText: { color: colors.muted, fontSize: 12, fontWeight: "600" },
  metaDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.border, marginHorizontal: 3 },
  flexText: { flex: 1 },
  schedule: { marginTop: 22, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.lightPurple, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  timeSide: { flex: 1 },
  endTime: { alignItems: "flex-end" },
  timeLabel: { color: colors.muted, fontSize: 10, letterSpacing: 0.8, fontWeight: "700" },
  timeValue: { color: colors.dark, fontSize: 20, fontWeight: "800", marginTop: 4 },
  durationBlock: { flex: 0.9, alignItems: "center", paddingHorizontal: 4 },
  durationText: { color: colors.primary, fontSize: 11, fontWeight: "700", marginBottom: 7, textAlign: "center" },
  timeline: { width: "100%", flexDirection: "row", alignItems: "center" },
  timelineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primary },
  timelineLine: { flex: 1, height: 2, backgroundColor: colors.primary },
  countBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.lightPurple },
  countBadgeText: { color: colors.primary, fontWeight: "800", fontSize: 13 },
  seatChipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 11 },
  seatChip: { backgroundColor: colors.lightPurple, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9 },
  seatChipText: { color: colors.primary, fontWeight: "700", fontSize: 13 },
  helperText: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  breakdownRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  breakdownLabel: { color: colors.muted, fontSize: 14, flexShrink: 1 },
  breakdownValue: { color: colors.dark, fontSize: 14, fontWeight: "700" },
  totalDivider: { height: 1, backgroundColor: colors.lightPurple, marginVertical: 16 },
  totalLabel: { color: colors.dark, fontSize: 15, fontWeight: "800" },
  totalValue: { color: colors.primary, fontSize: 22, fontWeight: "800" },
  noteCard: { padding: 15, backgroundColor: colors.lightPurple, borderRadius: 16, flexDirection: "row", alignItems: "flex-start", gap: 10 },
  noteContent: { flex: 1 },
  noteTitle: { color: colors.dark, fontSize: 14, fontWeight: "800", marginBottom: 5 },
  noteText: { color: colors.dark, fontSize: 12, lineHeight: 19 },
  footer: { backgroundColor: colors.white, borderTopColor: colors.lightPurple, borderTopWidth: 1, paddingHorizontal: 16, paddingTop: 13, paddingBottom: 3 },
  footerPriceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  footerCaption: { color: colors.muted, fontSize: 12 },
  footerPrice: { color: colors.primary, fontSize: 24, fontWeight: "800", marginTop: 2 },
  footerNote: { color: colors.muted, fontSize: 12 },
  payButton: { minHeight: 52, backgroundColor: colors.primary, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  payButtonDisabled: { backgroundColor: colors.mediumGray },
  payButtonText: { color: colors.white, fontSize: 15, fontWeight: "800" },
  editSelectionButton: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  editSelectionText: { color: colors.primary, fontSize: 13, fontWeight: "700" },
});
