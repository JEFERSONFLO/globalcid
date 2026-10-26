
import { useRoutes } from "@/features/Schedule/hook/useScheduledRoutes";
import { Route } from "@/features/routes/types/Route";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  ListRenderItem,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRegisterRoutesDriver } from "../hook/useRegisterRoutesDriver";

const ITEMS_PER_PAGE = 6;

type RoutesDriverStepProps = {
  onComplete: (selectedRoutes: Route[]) => void;

};

const RoutesDriverStep: React.FC<RoutesDriverStepProps> = ({
  onComplete
}) => {
  const [selectedRoutes, setSelectedRoutes] = useState<Route[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [filteredRoutes, setFilteredRoutes] = useState<Route[]>([]);

  const { data: routes, error, refetch } = useRoutes("QUICK");
  const {
    handleRegisterRoutes,
    loading: registering,
    error: registerError,
  } = useRegisterRoutesDriver();

  // Filtrar rutas basado en la búsqueda
  useEffect(() => {
    if (!routes) return;

    if (searchQuery.trim() === "") {
      setFilteredRoutes(routes);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = routes.filter(
        (route) =>
          route.origin.toLowerCase().includes(query) ||
          route.destination.toLowerCase().includes(query) ||
          `${route.origin}-${route.destination}`.toLowerCase().includes(query)
      );
      setFilteredRoutes(filtered);
    }
    setCurrentPage(1); // Resetear a la primera página al buscar
  }, [searchQuery, routes]);

  const totalPages = Math.ceil(filteredRoutes.length / ITEMS_PER_PAGE);

  const getCurrentPageRoutes = (): Route[] => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredRoutes.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  };

  // Manejar selección de ruta
  const handleSelectRoute = (route: Route) => {
    if (selectedRoutes.some((r) => r.id === route.id)) {
      setSelectedRoutes(selectedRoutes.filter((r) => r.id !== route.id));
    } else {
      if (selectedRoutes.length >= 3) {
        Alert.alert(
          "Límite alcanzado",
          "Solo puedes seleccionar un máximo de 3 rutas.",
          [{ text: "Entendido" }]
        );
        return;
      }
      setSelectedRoutes([...selectedRoutes, route]);
    }
  };

  const isRouteSelected = (routeId: string): boolean => {
    return selectedRoutes.some((r) => r.id === routeId);
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Manejar completar selección y registrar rutas
  const handleComplete = async () => {
    if (selectedRoutes.length === 0) {
      Alert.alert(
        "Ruta requerida",
        "Debes seleccionar al menos una ruta para continuar.",
        [{ text: "Entendido" }]
      );
      return;
    }

    const data = {
      routerId: selectedRoutes.map((r) => r.id),
    };

    const result = await handleRegisterRoutes(data);

    if (result) {
      Alert.alert("Éxito", "Rutas registradas correctamente.");
      onComplete(selectedRoutes);
    } else {
      Alert.alert(
        "Error",
        registerError || "No se pudieron registrar las rutas."
      );
    }
  };

  const renderRouteItem: ListRenderItem<Route> = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.routeItem,
        isRouteSelected(item.id) && styles.routeItemSelected,
      ]}
      onPress={() => handleSelectRoute(item)}
    >
      <View style={styles.routeInfo}>
        <Text style={styles.routeText}>
          {item.origin} - {item.destination}
        </Text>
      </View>
      <View style={styles.routeSelection}>
        {isRouteSelected(item.id) ? (
          <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
        ) : (
          <View style={styles.unselectedCircle} />
        )}
      </View>
    </TouchableOpacity>
  );
  /* 
    if (loading) {
      return (
        <View style={styles.container}>
          <Text>Cargando rutas...</Text>
        </View>
      );
    } */

  /*   if (error) {
      return (
        <View style={styles.container}>
          <Text>Error al cargar rutas: {error}</Text>
          <TouchableOpacity onPress={refetch}>
            <Text style={{ color: colors.primary }}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      );
    } */

  return (
    <View style={styles.container}>
      {/* Buscador */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search"
          size={20}
          color={colors.muted}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar rutas (origen-destino)"
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={colors.muted}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Ionicons name="close-circle" size={20} color={colors.muted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Rutas seleccionadas */}
      {selectedRoutes.length > 0 && (
        <View style={styles.selectedRoutesContainer}>
          <Text style={styles.selectedTitle}>Rutas seleccionadassss:</Text>
          <View style={styles.selectedRoutesList}>
            {selectedRoutes.map((route) => (
              <View key={route.id} style={styles.selectedRoutePill}>
                <Text style={styles.selectedRouteText}>
                  {route.origin}-{route.destination}
                </Text>
                <TouchableOpacity
                  onPress={() => handleSelectRoute(route)}
                  style={styles.removeButton}
                >
                  <Ionicons name="close" size={16} color={colors.white} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Lista de rutas */}
      <FlatList
        data={getCurrentPageRoutes()}
        renderItem={renderRouteItem}
        keyExtractor={(item) => item.id}
        style={styles.routesList}
        contentContainerStyle={styles.listContent}
      />

      {/* Paginación */}
      {filteredRoutes.length > ITEMS_PER_PAGE && (
        <View style={styles.paginationContainer}>
          <TouchableOpacity
            style={[
              styles.paginationButton,
              currentPage === 1 && styles.paginationButtonDisabled,
            ]}
            onPress={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <Ionicons
              name="chevron-back"
              size={20}
              color={currentPage === 1 ? colors.muted : colors.primary}
            />
          </TouchableOpacity>

          <Text style={styles.paginationText}>
            Página {currentPage} de {totalPages}
          </Text>

          <TouchableOpacity
            style={[
              styles.paginationButton,
              currentPage === totalPages && styles.paginationButtonDisabled,
            ]}
            onPress={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <Ionicons
              name="chevron-forward"
              size={20}
              color={currentPage === totalPages ? colors.muted : colors.primary}
            />
          </TouchableOpacity>
        </View>
      )}

      {/* Botón continuar */}
      <TouchableOpacity
        style={[
          styles.continueButton,
          selectedRoutes.length === 0 && styles.continueButtonDisabled,
        ]}
        onPress={handleComplete}
        disabled={selectedRoutes.length === 0 || registering}
      >
        <Text style={styles.continueButtonText}>
          {registering
            ? "Registrando..."
            : `Continuar (${selectedRoutes.length}/3)`}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
  },
  selectedRoutesContainer: {
    marginBottom: 16,
  },
  selectedTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  selectedRoutesList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  selectedRoutePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  selectedRouteText: {
    color: colors.white,
    fontSize: 14,
    marginRight: 6,
  },
  removeButton: {
    padding: 2,
  },
  routesList: {
    flex: 1,
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 8,
  },
  routeItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.white,
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
  },
  routeItemSelected: {
    borderWidth: 1,
    borderColor: colors.primary,
  },
  routeInfo: {
    flex: 1,
  },
  routeText: {
    fontSize: 16,
    color: colors.text,
  },
  routeSelection: {
    marginLeft: 12,
  },
  unselectedCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
  },
  paginationContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    gap: 16,
  },
  paginationButton: {
    padding: 8,
  },
  paginationButtonDisabled: {
    opacity: 0.5,
  },
  paginationText: {
    fontSize: 14,
    color: colors.muted,
  },
  continueButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  continueButtonDisabled: {
    backgroundColor: colors.gray,
  },
  continueButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
});

export default RoutesDriverStep;
