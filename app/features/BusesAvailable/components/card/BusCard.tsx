// GLOBALCID_BUSES_ACCORDION_V10_3
import { colors } from "@/theme/colors";
import { getServiceIcon } from "@/utils/icons";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { BusesResponse } from "../../types/Bus.type";

interface BusCardProps {
  item: BusesResponse;
  expanded: boolean;
  onToggle: (busId: string) => void;
  expandedServices: string | null;
  toggleServices: (busId: string) => void;
  handleSelectBus?: (bus: BusesResponse) => void;
  openPhotosModal?: (bus: BusesResponse) => void;
}

const formatDuration = (value?: string | number) => {
  if (value === undefined || value === null || value === "") return "Duración no disponible";
  const raw = typeof value === "number" ? value : Number(value);
  if (!Number.isNaN(raw) && Number.isFinite(raw) && raw >= 0) {
    const hours = Math.floor(raw / 60);
    const minutes = raw % 60;
    if (hours > 0 && minutes > 0) return `${hours} h ${minutes} min`;
    if (hours > 0) return `${hours} h`;
    return `${minutes} min`;
  }
  return String(value);
};

const formatPrice = (value?: number) => {
  if (value === undefined || value === null || !Number.isFinite(Number(value))) {
    return "Precio no disponible";
  }
  return Number(value).toLocaleString("es-PE", { style: "currency", currency: "PEN" });
};

export default function BusCard({
  item,
  expanded,
  onToggle,
  expandedServices,
  toggleServices,
  handleSelectBus,
  openPhotosModal,
}: BusCardProps) {
  const services = item.bus?.services?.flatMap((service) => service.service).filter(Boolean) || [];
  const servicesExpanded = expandedServices === item.id;
  const visibleServices = servicesExpanded ? services : services.slice(0, 4);
  const seatsTotal = item.bus?.seatsTotal ?? 0;
  const durationLabel = formatDuration(item.durationMinutes);
  const maxSize = item.bus?.maxSize?.trim() || "No especificado";
  const maxWeight = item.bus?.maxWeight ? `${item.bus.maxWeight} kg` : "No especificado";
  const hasRating = typeof item.rating === "number" && Number.isFinite(item.rating);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.typeChip}>
          <MaterialIcons name="directions-bus" size={18} color={colors.white} />
          <Text style={styles.typeChipText} numberOfLines={1}>{item.bus.type || "Estándar"}</Text>
        </View>

        <View style={styles.headerActions}>
          {hasRating ? (
            <View style={styles.ratingPill}>
              <MaterialIcons name="star" size={15} color={colors.warning} />
              <Text style={styles.ratingText}>{item.rating}</Text>
            </View>
          ) : null}
          <TouchableOpacity
            onPress={() => onToggle(item.id)}
            style={styles.toggleButton}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityState={{ expanded }}
            accessibilityLabel={expanded ? "Ocultar detalles del bus" : "Ver detalles del bus"}
          >
            <Text style={styles.toggleText}>{expanded ? "Menos" : "Detalles"}</Text>
            <MaterialIcons
              name={expanded ? "keyboard-arrow-up" : "keyboard-arrow-down"}
              size={22}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.scheduleRow}>
        <View style={styles.scheduleSide}>
          <Text style={styles.sideLabel}>Salida</Text>
          <Text style={styles.timeText}>{item.departureTime || "--:--"}</Text>
          {expanded ? (
            <Text style={styles.terminalName} numberOfLines={1}>
              {item.departureTerminal?.name || "Terminal de salida"}
            </Text>
          ) : null}
        </View>

        <View style={styles.durationColumn}>
          <Text style={styles.durationPill}>{durationLabel}</Text>
          <View style={styles.timelineRow}>
            <View style={styles.timelineDot} />
            <View style={styles.timelineLine} />
            <View style={styles.timelineDot} />
          </View>
        </View>

        <View style={styles.scheduleSide}>
          <Text style={styles.sideLabel}>Llegada</Text>
          <Text style={styles.timeText}>{item.arrivalTime || "--:--"}</Text>
          {expanded ? (
            <Text style={styles.terminalName} numberOfLines={1}>
              {item.arrivalTerminal?.name || "Terminal de llegada"}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.quickMetaRow}>
        <View style={styles.metaChip}>
          <MaterialIcons name="event-seat" size={16} color={colors.muted} />
          <Text style={styles.metaChipText}>{seatsTotal} asientos</Text>
        </View>
        <View style={styles.metaChip}>
          <MaterialIcons
            name={item.bus.allowPackages ? "check-circle" : "cancel"}
            size={16}
            color={item.bus.allowPackages ? colors.success : colors.error}
          />
          <Text style={styles.metaChipText}>
            {item.bus.allowPackages ? "Equipaje permitido" : "Sin equipaje"}
          </Text>
        </View>
      </View>

      {expanded ? (
        <View>
          <View style={styles.terminalsBox}>
            <View style={styles.terminalRow}>
              <MaterialIcons name="trip-origin" size={16} color={colors.success} style={styles.terminalIcon} />
              <View style={styles.terminalCopy}>
                <Text style={styles.terminalLabel}>Punto de salida</Text>
                <Text style={styles.terminalAddress} numberOfLines={2}>
                  {item.departureTerminal?.address || "No especificado"}
                </Text>
              </View>
            </View>
            <View style={styles.terminalDivider} />
            <View style={styles.terminalRow}>
              <MaterialIcons name="place" size={16} color={colors.error} style={styles.terminalIcon} />
              <View style={styles.terminalCopy}>
                <Text style={styles.terminalLabel}>Punto de llegada</Text>
                <Text style={styles.terminalAddress} numberOfLines={2}>
                  {item.arrivalTerminal?.address || "No especificado"}
                </Text>
              </View>
            </View>
          </View>

          {item.bus.allowPackages ? (
            <View style={styles.detailSection}>
              <Text style={styles.sectionTitle}>Equipaje</Text>
              <View style={styles.baggageInfoRow}>
                <View style={styles.baggageItem}>
                  <MaterialIcons name="straighten" size={14} color={colors.muted} />
                  <Text style={styles.baggageText}>Máx: {maxSize}</Text>
                </View>
                <View style={styles.baggageItem}>
                  <MaterialIcons name="fitness-center" size={14} color={colors.muted} />
                  <Text style={styles.baggageText}>Peso: {maxWeight}</Text>
                </View>
              </View>
            </View>
          ) : null}

          {services.length > 0 ? (
            <View style={styles.detailSection}>
              <View style={styles.servicesHeader}>
                <Text style={styles.sectionTitle}>Servicios incluidos</Text>
                {services.length > 4 ? (
                  <TouchableOpacity
                    style={styles.servicesToggle}
                    onPress={() => toggleServices(item.id)}
                    accessibilityRole="button"
                    accessibilityLabel={servicesExpanded ? "Ver menos servicios" : "Ver todos los servicios"}
                  >
                    <Text style={styles.servicesToggleText}>{servicesExpanded ? "Ver menos" : "Ver todos"}</Text>
                    <MaterialIcons name={servicesExpanded ? "expand-less" : "expand-more"} size={18} color={colors.primary} />
                  </TouchableOpacity>
                ) : null}
              </View>
              <View style={styles.servicesWrap}>
                {visibleServices.map((service, index) => (
                  <View key={`${service.name}-${index}`} style={styles.serviceChip}>
                    <View style={styles.serviceIconWrap}>{getServiceIcon(service.icon)}</View>
                    <Text style={styles.serviceChipText} numberOfLines={1}>{service.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

        </View>
      ) : null}

      <View style={[styles.actionsRow, !expanded && styles.actionsRowCompact]}>
        {expanded ? (
          <TouchableOpacity
            style={styles.photosButton}
            onPress={() => openPhotosModal?.(item)}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Ver fotos del bus"
          >
            <MaterialIcons name="photo-library" size={18} color={colors.primary} />
            <Text style={styles.photosButtonText}>Ver fotos</Text>
          </TouchableOpacity>
        ) : null}
        <View style={[styles.priceActionColumn, !expanded && styles.priceActionColumnCompact]}>
          <View style={styles.priceCopy}>
            <Text style={styles.priceCaption}>Precio por asiento</Text>
            <Text style={[styles.priceText, !expanded && styles.priceTextCompact]}>{formatPrice(item.price)}</Text>
          </View>
          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => handleSelectBus?.(item)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Seleccionar bus"
          >
            <Text style={styles.selectButtonText}>Seleccionar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.lightPurple,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  headerRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16, gap: 8,
  },
  typeChip: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.primary,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, gap: 8, flexShrink: 1,
  },
  typeChipText: { color: colors.white, fontSize: 15, fontWeight: "700", textTransform: "lowercase", flexShrink: 1 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 7 },
  ratingPill: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 9, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.light,
  },
  ratingText: { color: colors.dark, fontSize: 13, fontWeight: "700" },
  toggleButton: {
    minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center",
    paddingHorizontal: 8, gap: 1, backgroundColor: colors.lightPurple, borderRadius: 12,
  },
  toggleText: { color: colors.primary, fontSize: 12, fontWeight: "700" },
  scheduleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 15 },
  scheduleSide: { flex: 1, minWidth: 0 },
  sideLabel: { color: colors.muted, fontSize: 12, fontWeight: "600", marginBottom: 4 },
  timeText: { color: colors.dark, fontSize: 26, lineHeight: 32, fontWeight: "800" },
  terminalName: { marginTop: 4, color: colors.text, fontSize: 12, fontWeight: "600" },
  durationColumn: { width: 102, alignItems: "center", paddingHorizontal: 7 },
  durationPill: {
    color: colors.primary, fontSize: 12, fontWeight: "700", backgroundColor: colors.lightPurple,
    borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5, marginBottom: 8,
  },
  timelineRow: { width: "100%", flexDirection: "row", alignItems: "center" },
  timelineDot: { width: 9, height: 9, borderRadius: 99, backgroundColor: colors.primary },
  timelineLine: { flex: 1, height: 2, backgroundColor: colors.primary, marginHorizontal: 6 },
  quickMetaRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 },
  metaChip: {
    flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 8,
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 12,
  },
  metaChipText: { color: colors.text, fontSize: 12, fontWeight: "600" },
  terminalsBox: { borderRadius: 16, backgroundColor: colors.light, padding: 12, marginBottom: 14 },
  terminalRow: { flexDirection: "row", alignItems: "flex-start" },
  terminalIcon: { marginTop: 2, marginRight: 8 },
  terminalCopy: { flex: 1 },
  terminalLabel: { color: colors.muted, fontSize: 12, fontWeight: "600", marginBottom: 2 },
  terminalAddress: { color: colors.text, fontSize: 13, lineHeight: 18 },
  terminalDivider: { height: 1, backgroundColor: colors.border, marginVertical: 10, marginLeft: 24 },
  detailSection: { borderTopWidth: 1, borderTopColor: colors.lightPurple, paddingTop: 14, marginBottom: 14 },
  sectionTitle: { color: colors.dark, fontSize: 15, fontWeight: "700", marginBottom: 10 },
  baggageInfoRow: { flexDirection: "row", gap: 14, flexWrap: "wrap" },
  baggageItem: {
    flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.light,
    paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12,
  },
  baggageText: { color: colors.text, fontSize: 12 },
  servicesHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  servicesToggle: { flexDirection: "row", alignItems: "center", gap: 2, minHeight: 44 },
  servicesToggleText: { color: colors.primary, fontSize: 12, fontWeight: "700" },
  servicesWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  serviceChip: {
    minWidth: "46%", maxWidth: "100%", flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: colors.light, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 9,
  },
  serviceIconWrap: { width: 18, alignItems: "center", justifyContent: "center" },
  serviceChipText: { flex: 1, color: colors.text, fontSize: 12 },
  photosButton: {
    minHeight: 44, paddingHorizontal: 14, borderRadius: 12,
    borderWidth: 1, borderColor: colors.lightPurple, backgroundColor: colors.light,
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
  },
  photosButtonText: { color: colors.primary, fontSize: 13, fontWeight: "700" },
  actionsRow: {
    borderTopWidth: 1, borderTopColor: colors.lightPurple, paddingTop: 14,
    flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 10,
  },
  actionsRowCompact: { alignItems: "center" },
  priceActionColumn: { alignItems: "flex-end", flex: 1 },
  priceActionColumnCompact: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  priceCopy: { alignItems: "flex-end" },
  priceCaption: { color: colors.muted, fontSize: 11, marginBottom: 3 },
  priceText: { color: colors.primary, fontSize: 22, fontWeight: "800", marginBottom: 10 },
  priceTextCompact: { marginBottom: 0 },
  selectButton: {
    backgroundColor: colors.primary, minHeight: 44, paddingHorizontal: 18, borderRadius: 999,
    alignItems: "center", justifyContent: "center",
  },
  selectButtonText: { color: colors.white, fontSize: 14, fontWeight: "700" },
});
