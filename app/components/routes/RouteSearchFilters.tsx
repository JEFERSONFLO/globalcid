// GLOBALCID_ROUTE_FILTERS_V9
// Selector reutilizable de ciudades. El buscador vive donde se elige la ciudad.
import { colors } from "@/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useMemo, useRef, useState } from "react";
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { Route } from "@/features/routes/types/Route";
import { SafeAreaView } from "react-native-safe-area-context";

export type RouteFilterSelection = { origin: string; destination: string };
type Field = "origin" | "destination";
type CityOption = { name: string; count: number };

type Props = {
  routes: Route[];
  value: RouteFilterSelection;
  onChange: (next: RouteFilterSelection) => void;
};

const canonical = (text: string) => text.trim().toLocaleLowerCase("es");

export default function RouteSearchFilters({ routes, value, onChange }: Props) {
  const [editing, setEditing] = useState<Field | null>(null);
  const [query, setQuery] = useState("");
  const input = useRef<TextInput>(null);

  const open = (field: Field) => {
    setQuery("");
    setEditing(field);
  };
  const close = () => {
    Keyboard.dismiss();
    setEditing(null);
    setQuery("");
  };

  const options = useMemo<CityOption[]>(() => {
    if (!editing) return [];
    const counts = new Map<string, CityOption>();
    for (const route of routes) {
      // Destinos: solo los que salen del origen elegido; orígenes: solo
      // los que llegan al destino elegido. Evita combinaciones imposibles.
      if (editing === "destination" && value.origin && canonical(route.origin) !== canonical(value.origin)) continue;
      if (editing === "origin" && value.destination && canonical(route.destination) !== canonical(value.destination)) continue;
      const name = (editing === "origin" ? route.origin : route.destination)?.trim();
      if (!name) continue;
      const key = canonical(name);
      const existing = counts.get(key);
      if (existing) existing.count += 1;
      else counts.set(key, { name, count: 1 });
    }
    const term = canonical(query);
    return [...counts.values()]
      .filter((option) => canonical(option.name).includes(term))
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
  }, [editing, query, routes, value.origin, value.destination]);

  const choose = (city: string) => {
    if (editing === "origin") {
      const nextDestination = value.destination && routes.some((route) =>
        canonical(route.origin) === canonical(city) && canonical(route.destination) === canonical(value.destination)
      ) ? value.destination : "";
      onChange({ origin: city, destination: nextDestination });
      setQuery("");
      if (nextDestination) close();
      else {
        // El pasajero ya seleccionó su salida; ahora puede elegir un destino
        // de los que realmente se ofrecen para esa salida.
        setEditing("destination");
        input.current?.focus();
      }
    } else if (editing === "destination") {
      onChange({ origin: value.origin, destination: city });
      close();
    }
  };

  const swap = () => {
    onChange({ origin: value.destination, destination: value.origin });
  };

  const clear = () => {
    onChange({ origin: "", destination: "" });
    close();
  };

  const hasFilter = !!value.origin || !!value.destination;
  const heading = editing === "origin" ? "Selecciona tu origen" : "Selecciona tu destino";

  return (
    <>
      <View style={styles.wrapper}>
        <View style={styles.box}>
          <TouchableOpacity
            style={styles.selector}
            accessibilityRole="button"
            accessibilityLabel={value.origin ? `Origen: ${value.origin}. Cambiar origen` : "Elegir ciudad de origen"}
            onPress={() => open("origin")}
            activeOpacity={0.8}
          >
            <View style={styles.originDot} />
            <View style={styles.selectorTextBox}>
              <Text style={styles.fieldLabel}>DESDE</Text>
              <Text numberOfLines={1} style={[styles.fieldValue, !value.origin && styles.placeholder]}>
                {value.origin || "Seleccionar origen"}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.selector}
            accessibilityRole="button"
            accessibilityLabel={value.destination ? `Destino: ${value.destination}. Cambiar destino` : "Elegir ciudad de destino"}
            onPress={() => open("destination")}
            activeOpacity={0.8}
          >
            <View style={styles.destinationDot} />
            <View style={styles.selectorTextBox}>
              <Text style={styles.fieldLabel}>HACIA</Text>
              <Text numberOfLines={1} style={[styles.fieldValue, !value.destination && styles.placeholder]}>
                {value.destination || "Seleccionar destino"}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Intercambiar origen y destino"
            accessibilityState={{ disabled: !hasFilter }}
            onPress={swap}
            disabled={!hasFilter}
            style={[styles.swapButton, !hasFilter && styles.swapDisabled]}
            activeOpacity={0.75}
          >
            <MaterialIcons name="swap-vert" size={21} color={colors.primary} />
          </TouchableOpacity>
        </View>
        <View style={styles.hintRow}>
          <Text style={styles.hint} numberOfLines={2}>
            {value.origin && !value.destination ? "Elige ahora un destino para afinar los resultados" :
              hasFilter ? "Las rutas se actualizan automáticamente" : "Elige las ciudades para encontrar tu ruta"}
          </Text>
          {hasFilter && (
            <TouchableOpacity accessibilityRole="button" onPress={clear} style={styles.reset} hitSlop={8}>
              <Text style={styles.resetLabel}>Limpiar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Modal
        visible={editing !== null}
        animationType="slide"
        transparent={false}
        onRequestClose={close}
      >
        <SafeAreaView style={styles.modalRoot}>
          <StatusBar backgroundColor={colors.light} barStyle="dark-content" />
          <KeyboardAvoidingView style={styles.modalFlex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <View style={styles.modalTop}>
              <Text style={styles.modalTitle} accessibilityRole="header">{heading}</Text>
              <TouchableOpacity style={styles.modalClose} onPress={close} accessibilityRole="button" accessibilityLabel="Cancelar selección">
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>
              {editing === "destination" && value.origin ? `Salidas desde ${value.origin}` :
                editing === "origin" && value.destination ? `Llegadas a ${value.destination}` :
                  "Busca y selecciona una ciudad disponible"}
            </Text>
            <View style={styles.searchBox}>
              <MaterialIcons name="search" size={21} color={colors.muted} />
              <TextInput
                ref={input}
                autoFocus
                style={styles.searchInput}
                placeholder="Buscar ciudad..."
                placeholderTextColor={colors.muted}
                accessibilityLabel="Buscar ciudad"
                value={query}
                onChangeText={setQuery}
                autoCapitalize="words"
                autoCorrect={false}
                returnKeyType="search"
              />
              {!!query && (
                <TouchableOpacity onPress={() => { setQuery(""); input.current?.focus(); }} style={styles.clearSearch} accessibilityLabel="Borrar búsqueda" accessibilityRole="button">
                  <MaterialIcons name="close" size={20} color={colors.muted} />
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.optionCounter}>{options.length} {options.length === 1 ? "ciudad disponible" : "ciudades disponibles"}</Text>
            <FlatList
              data={options}
              keyExtractor={(item) => canonical(item.name)}
              keyboardShouldPersistTaps="always"
              keyboardDismissMode="on-drag"
              contentContainerStyle={styles.optionsList}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => choose(item.name)}
                  activeOpacity={0.75}
                  style={styles.cityRow}
                  accessibilityRole="button"
                  accessibilityLabel={`Seleccionar ${item.name}`}
                >
                  <MaterialIcons name="place" size={21} color={colors.primary} />
                  <Text style={styles.cityName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.cityCount}>{item.count} {item.count === 1 ? "ruta" : "rutas"}</Text>
                  <MaterialIcons name="chevron-right" size={20} color={colors.muted} />
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <View style={styles.cityDivider} />}
              ListEmptyComponent={
                <View style={styles.emptyCities}>
                  <MaterialIcons name="location-off" color={colors.muted} size={34} />
                  <Text style={styles.emptyTitle}>No hay ciudades que coincidan</Text>
                  <Text style={styles.emptyHint}>Prueba con otro nombre o cambia el filtro anterior.</Text>
                </View>
              }
            />
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 5 },
  box: { borderWidth: 1, borderColor: "#EBE5F1", backgroundColor: colors.white, borderRadius: 18, overflow: "hidden", position: "relative" },
  selector: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 12, paddingLeft: 16, paddingRight: 66 },
  originDot: { height: 11, width: 11, borderRadius: 6, backgroundColor: "#3EAD71" },
  destinationDot: { height: 11, width: 11, borderRadius: 6, backgroundColor: "#EC605A" },
  selectorTextBox: { flex: 1, minWidth: 0 },
  fieldLabel: { fontSize: 10, fontWeight: "700", color: colors.muted, letterSpacing: 0.7, marginBottom: 3 },
  fieldValue: { fontSize: 15, fontWeight: "600", color: colors.dark },
  placeholder: { fontWeight: "400", color: colors.gray },
  divider: { height: 1, backgroundColor: "#F0EBF5", marginLeft: 39 },
  swapButton: { position: "absolute", right: 16, top: 43, height: 44, width: 44, backgroundColor: colors.lightPurple, borderRadius: 15, borderWidth: 3, borderColor: colors.white, alignItems: "center", justifyContent: "center" },
  swapDisabled: { opacity: 0.5 },
  hintRow: { flexDirection: "row", alignItems: "center", minHeight: 42, gap: 8 },
  hint: { flex: 1, color: colors.muted, fontSize: 12, lineHeight: 17 },
  reset: { minHeight: 42, justifyContent: "center", paddingHorizontal: 5 },
  resetLabel: { color: colors.primary, fontSize: 13, fontWeight: "700" },
  modalRoot: { flex: 1, backgroundColor: colors.light },
  modalFlex: { flex: 1 },
  modalTop: { minHeight: 64, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  modalTitle: { flex: 1, color: colors.dark, fontSize: 20, fontWeight: "700" },
  modalClose: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  cancelText: { color: colors.primary, fontSize: 14, fontWeight: "600" },
  modalSubtitle: { color: colors.muted, fontSize: 13, marginHorizontal: 16, marginBottom: 14 },
  searchBox: { marginHorizontal: 14, minHeight: 52, borderRadius: 13, borderColor: "#E6DEEC", borderWidth: 1, backgroundColor: colors.white, flexDirection: "row", alignItems: "center", gap: 9, paddingLeft: 14, paddingRight: 6 },
  searchInput: { flex: 1, minHeight: 50, color: colors.dark, fontSize: 16, paddingVertical: 10 },
  clearSearch: { minHeight: 44, width: 42, alignItems: "center", justifyContent: "center" },
  optionCounter: { color: colors.muted, marginTop: 18, marginBottom: 8, paddingHorizontal: 18, fontSize: 12 },
  optionsList: { paddingBottom: 24, flexGrow: 1 },
  cityRow: { backgroundColor: colors.white, minHeight: 58, paddingHorizontal: 17, flexDirection: "row", alignItems: "center", gap: 10 },
  cityDivider: { height: 1, backgroundColor: "#EEE8F3", marginLeft: 47 },
  cityName: { flex: 1, color: colors.dark, fontSize: 15, fontWeight: "600" },
  cityCount: { color: colors.muted, fontSize: 12 },
  emptyCities: { flex: 1, alignItems: "center", justifyContent: "center", padding: 36, gap: 8 },
  emptyTitle: { color: colors.dark, fontWeight: "700", textAlign: "center" },
  emptyHint: { color: colors.muted, textAlign: "center", fontSize: 13 },
});
