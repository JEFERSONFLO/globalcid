import { ZoomableView } from "@/components/ZoomableView";
import { SeatsV2, SvgNode, renderSvgNode } from "@/helper/svgSeatMultiFloor";
import { colors } from "@/theme/colors";
import { router, useLocalSearchParams } from "expo-router";
import { XMLParser } from "fast-xml-parser";
import {
  Armchair,
  CalendarDays,
  Clock3,
  Package,
  RefreshCw,
  Ticket,
  Wallet,
} from "lucide-react-native";
import React, { memo, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg from "react-native-svg";

import { useRefreshSeats, useSeatsV2 } from "../hook/useSeats";
import { SeatBookingStatus } from "../interfaces/Seat.interface";

const formatDateLabel = (value?: string | string[]) => {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return "Fecha por confirmar";
  const date = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(raw);
  return date.toLocaleDateString("es-PE", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
};

const formatMoney = (value?: string | string[]) => {
  const raw = Array.isArray(value) ? value[0] : value;
  const number = Number(raw);
  if (!raw || Number.isNaN(number)) return null;
  return number.toLocaleString("es-PE", {
    style: "currency",
    currency: "PEN",
  });
};

const sortSeatNames = (values: string[]) => {
  return [...values].sort((a, b) => {
    const na = Number(a);
    const nb = Number(b);
    if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
    return a.localeCompare(b, "es", { numeric: true });
  });
};

export const BusSeatScreen = memo(() => {
  const {
    busId,
    idRoute,
    origin,
    destination,
    date,
    departureTime,
    arrivalTime,
    busName,
    durationMinutes,
    price,
    busAvailabilityId,
    maxSize,
    maxWeight,
  } = useLocalSearchParams();

  const { data: busData, isLoading, isError, isRefetching } = useSeatsV2(busId as string);
  const refreshSeats = useRefreshSeats();

  const [selectedSeats, setSelectedSeats] = useState<Map<string, string>>(new Map());
  const [activeFloorId, setActiveFloorId] = useState<string | null>(null);

  const parser = useMemo(
    () =>
      new XMLParser({
        ignoreAttributes: false,
        attributeNamePrefix: "",
      }),
    []
  );

  const layouts = useMemo(
    () => [...(busData?.bus?.svgLayout?.floors ?? [])].sort((a, b) => a.floor - b.floor),
    [busData]
  );

  useEffect(() => {
    if (!activeFloorId && layouts[0]?.id) {
      setActiveFloorId(layouts[0].id);
    }
    if (activeFloorId && layouts.length > 0 && !layouts.some((layout) => layout.id === activeFloorId)) {
      setActiveFloorId(layouts[0].id);
    }
  }, [activeFloorId, layouts]);

  const toggleSeat = (seatId: string, seatName: string, bookingStatus: SeatBookingStatus) => {
    if (bookingStatus === "RESERVED") return;

    setSelectedSeats((prev) => {
      const next = new Map(prev);
      if (next.has(seatId)) next.delete(seatId);
      else next.set(seatId, seatName);
      return next;
    });
  };

  const handleRefresh = () => refreshSeats(busId as string);

  const handleReserve = () => {
    if (selectedSeats.size === 0) {
      alert("Por favor selecciona al menos un asiento");
      return;
    }

    router.push({
      pathname: "/Shedule/reservation/ReservationConfirmation",
      params: {
        seatIds: Array.from(selectedSeats.keys()),
        seatNames: Array.from(selectedSeats.values()),
        busId,
        origin,
        destination,
        idRoute,
        date,
        departureTime,
        arrivalTime,
        busName,
        durationMinutes,
        price,
        busAvailabilityId,
      },
    });
  };

  const handlePackageDelivery = () => {
    router.push({
      pathname: "/Shedule/company/package/PackageDelivery",
      params: {
        busId,
        origin,
        destination,
        idRoute,
        date,
        departureTime,
        arrivalTime,
        busName,
        maxSize: maxSize as string,
        maxWeight: maxWeight as string,
        busAvailabilityId,
      },
    });
  };

  const hasPackageService = Boolean(maxSize && maxWeight);

  if (isLoading && !busData) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loaderText}>Cargando plano de asientos...</Text>
      </View>
    );
  }

  if (isError || !busData) {
    return (
      <View style={styles.loader}>
        <Text style={styles.errorTitle}>No pudimos cargar los asientos</Text>
        <Text style={styles.errorText}>Inténtalo de nuevo para consultar la disponibilidad.</Text>
        <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
          <RefreshCw size={18} color={colors.white} />
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const { seats = [] } = busData;

  const seatsByFloorId = seats.reduce<Record<string, SeatsV2[]>>((acc, seat) => {
    const floorId = seat.svgSeat?.floorId;
    if (!floorId) return acc;
    if (!acc[floorId]) acc[floorId] = [];
    acc[floorId].push(seat);
    return acc;
  }, {});

  const activeLayout = layouts.find((layout) => layout.id === activeFloorId) ?? layouts[0];
  const selectedSeatIds = Array.from(selectedSeats.keys());
  const selectedSeatNames = sortSeatNames(Array.from(selectedSeats.values()));
  const activeFloorSeats = activeLayout ? seatsByFloorId[activeLayout.id] ?? [] : [];
  const availableCount = activeFloorSeats.filter((seat) => seat.operationalStatus === "ACTIVE" && seat.bookingStatus === "AVAILABLE").length;
  const reservedCount = activeFloorSeats.filter((seat) => seat.bookingStatus === "RESERVED").length;
  const totalPriceLabel = (() => {
    const unit = formatMoney(price);
    const raw = Array.isArray(price) ? price[0] : price;
    const number = Number(raw);
    if (selectedSeats.size === 0 || !raw || Number.isNaN(number)) return unit;
    return (number * selectedSeats.size).toLocaleString("es-PE", { style: "currency", currency: "PEN" });
  })();

  let activeParsed: SvgNode | null = null;
  if (activeLayout) {
    try {
      activeParsed = parser.parse(activeLayout.svgMarkup);
    } catch {
      activeParsed = null;
    }
  }

  const activeSeatMap = new Map<string, SeatsV2>();
  activeFloorSeats.forEach((seat) => {
    if (seat.svgSeat?.svgSeatId) activeSeatMap.set(seat.svgSeat.svgSeatId, seat);
  });

  const renderSeatCanvas = () => {
    if (!activeLayout) {
      return (
        <Text style={styles.noticeBox}>
          Este bus no tiene un diseño SVG de asientos disponible. Comprueba que la empresa haya asignado y guardado su plano.
        </Text>
      );
    }

    if (!activeParsed?.svg) {
      return <Text style={styles.noticeBox}>No se pudo interpretar el plano SVG de este piso.</Text>;
    }

    const viewBox = String(activeLayout.viewBox || activeParsed.svg.viewBox || "0 0 100 100");

    return (
      <>
        <View style={styles.canvasCard}>
          <View style={styles.canvasHeader}>
            <View>
              <Text style={styles.canvasTitle}>Piso {activeLayout.floor}</Text>
              <Text style={styles.canvasHint}>Toca un asiento disponible para seleccionarlo.</Text>
            </View>
            <View style={styles.canvasMetaWrap}>
              <View style={styles.canvasMetaChip}>
                <Text style={styles.canvasMetaValue}>{availableCount}</Text>
                <Text style={styles.canvasMetaLabel}>libres</Text>
              </View>
              <View style={styles.canvasMetaChip}>
                <Text style={styles.canvasMetaValue}>{reservedCount}</Text>
                <Text style={styles.canvasMetaLabel}>ocupados</Text>
              </View>
            </View>
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendSwatch, { backgroundColor: colors.primary }]} />
              <Text style={styles.legendText}>Disponible</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendSwatch, { backgroundColor: "#4ADE80" }]} />
              <Text style={styles.legendText}>Seleccionado</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendSwatch, { backgroundColor: colors.error }]} />
              <Text style={styles.legendText}>Ocupado</Text>
            </View>
          </View>

          <View style={styles.zoomHintBox}>
            <Text style={styles.zoomHintText}>Puedes acercar el plano para ver mejor los asientos. El bus se mantiene fijo.</Text>
          </View>

          <View style={styles.seatViewport}>
            <ZoomableView minScale={1} maxScale={3} containerStyle={styles.zoomableCanvas}>
              <Svg width="100%" height={620} viewBox={viewBox}>
              {renderSvgNode(activeParsed.svg, activeSeatMap, selectedSeatIds, (svgSeatId) => {
                const seat = activeSeatMap.get(svgSeatId);
                if (!seat || seat.operationalStatus !== "ACTIVE") return;
                toggleSeat(seat.id, seat.name, seat.bookingStatus);
              })}
            </Svg>
            </ZoomableView>
          </View>
        </View>

        {activeFloorSeats.length === 0 && (
          <Text style={styles.noticeBox}>
            El plano está disponible, pero este piso aún no tiene asientos vinculados. No podrás reservar hasta que la empresa los configure.
          </Text>
        )}
      </>
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={handleRefresh} />}
      >
        <View style={styles.topHeader}>
          <Text style={styles.title}>Selecciona tus asientos</Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryTopRow}>
            <View style={styles.routeBlock}>
              <Text style={styles.routeText}>{String(origin || "Origen")} → {String(destination || "Destino")}</Text>
              <Text style={styles.busNameText}>{String(busName || "Bus seleccionado")}</Text>
            </View>
            {hasPackageService ? (
              <TouchableOpacity style={styles.packageButton} onPress={handlePackageDelivery}>
                <Package size={16} color={colors.primary} />
                <Text style={styles.packageButtonText}>Encomiendas</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.summaryMetaGrid}>
            <View style={styles.summaryMetaChip}>
              <CalendarDays size={14} color={colors.primary} />
              <Text style={styles.summaryMetaText}>{formatDateLabel(date)}</Text>
            </View>
            <View style={styles.summaryMetaChip}>
              <Clock3 size={14} color={colors.primary} />
              <Text style={styles.summaryMetaText}>{String(departureTime || "--:--")} - {String(arrivalTime || "--:--")}</Text>
            </View>
            <View style={styles.summaryMetaChip}>
              <Ticket size={14} color={colors.primary} />
              <Text style={styles.summaryMetaText}>{selectedSeats.size} seleccionados</Text>
            </View>
            <View style={styles.summaryMetaChip}>
              <Wallet size={14} color={colors.primary} />
              <Text style={styles.summaryMetaText}>{formatMoney(price) || "Precio por confirmar"}</Text>
            </View>
          </View>
        </View>

        {layouts.length > 1 ? (
          <View style={styles.floorTabsRow}>
            {layouts.map((layout) => {
              const isActive = activeLayout?.id === layout.id;
              return (
                <TouchableOpacity
                  key={layout.id}
                  style={[styles.floorTab, isActive && styles.floorTabActive]}
                  onPress={() => setActiveFloorId(layout.id)}
                >
                  <Text style={[styles.floorTabText, isActive && styles.floorTabTextActive]}>
                    Piso {layout.floor}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}

        {renderSeatCanvas()}
      </ScrollView>

      <View style={styles.footerWrap}>
        <View style={styles.footerCard}>
          <View style={styles.footerTopRow}>
            <View style={styles.footerInfoBlock}>
              <Text style={styles.footerLabel}>Asientos seleccionados</Text>
              <Text style={styles.footerSeatsText}>
                {selectedSeatNames.length > 0 ? selectedSeatNames.join(", ") : "Aún no has elegido asientos"}
              </Text>
            </View>
            <View style={styles.footerPriceBlock}>
              <Text style={styles.footerLabel}>Total</Text>
              <Text style={styles.footerPrice}>{totalPriceLabel || "--"}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.reserveButton, selectedSeats.size === 0 && styles.reserveButtonDisabled]}
            disabled={selectedSeats.size === 0}
            onPress={handleReserve}
          >
            <Armchair size={18} color={colors.white} />
            <Text style={styles.reserveButtonText}>
              Reservar {selectedSeats.size > 0 ? `(${selectedSeats.size})` : ""}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});

BusSeatScreen.displayName = "BusSeatScreen";

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.light,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 170,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    backgroundColor: colors.light,
  },
  loaderText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.muted,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.dark,
    textAlign: "center",
  },
  errorText: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 16,
    minHeight: 46,
    borderRadius: 14,
    paddingHorizontal: 18,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  retryButtonText: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 14,
  },
  topHeader: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 12,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  title: {
    color: colors.black,
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  summaryCard: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.lightPurple,
  },
  summaryTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  routeBlock: {
    flex: 1,
  },
  routeText: {
    color: colors.dark,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "800",
  },
  busNameText: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 13,
  },
  packageButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    backgroundColor: colors.lightPurple,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  packageButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700",
  },
  summaryMetaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14,
  },
  summaryMetaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.light,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  summaryMetaText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
  floorTabsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
    marginHorizontal: 16,
  },
  floorTab: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  floorTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  floorTabText: {
    color: colors.dark,
    fontSize: 13,
    fontWeight: "700",
  },
  floorTabTextActive: {
    color: colors.white,
  },
  canvasCard: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 24,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.lightPurple,
  },
  canvasHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 14,
  },
  canvasTitle: {
    color: colors.dark,
    fontSize: 18,
    fontWeight: "800",
  },
  canvasHint: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 13,
  },
  canvasMetaWrap: {
    flexDirection: "row",
    gap: 8,
  },
  canvasMetaChip: {
    minWidth: 64,
    borderRadius: 14,
    backgroundColor: colors.light,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: "center",
  },
  canvasMetaValue: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "800",
  },
  canvasMetaLabel: {
    color: colors.muted,
    fontSize: 11,
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendSwatch: {
    width: 12,
    height: 12,
    borderRadius: 99,
  },
  legendText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
  zoomHintBox: {
    marginBottom: 14,
    backgroundColor: colors.lightPurple,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  zoomHintText: {
    color: colors.dark,
    fontSize: 12,
    lineHeight: 18,
  },
  seatViewport: {
    minHeight: 620,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  zoomableCanvas: {
    width: "100%",
    minHeight: 620,
    alignItems: "center",
    justifyContent: "center",
  },
  noticeBox: {
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.lightPurple,
    color: colors.dark,
    fontSize: 14,
    lineHeight: 21,
  },
  footerWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 18,
    backgroundColor: colors.light,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.lightPurple,
  },
  footerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 12,
  },
  footerInfoBlock: {
    flex: 1,
  },
  footerPriceBlock: {
    alignItems: "flex-end",
  },
  footerLabel: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 4,
  },
  footerSeatsText: {
    color: colors.dark,
    fontSize: 14,
    fontWeight: "700",
  },
  footerPrice: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: "800",
  },
  reserveButton: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  reserveButtonDisabled: {
    backgroundColor: "#C9C9C9",
  },
  reserveButtonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: "800",
  },
});
