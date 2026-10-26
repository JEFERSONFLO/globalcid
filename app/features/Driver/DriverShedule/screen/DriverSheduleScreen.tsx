import EmptyState from "@/components/EmptyState";
import Header from "@/components/Header";
import LoadingState from "@/components/LoadingState";
import { useCompanyTenant } from "@/features/Bus/hooks/useCompanyTenant";
import { CompanyResponse, CompanyType } from "@/features/Bus/types/companyType";
import { colors } from "@/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { Calendar, DateData } from "react-native-calendars";
import CompanyDriverCard from "../../DriverAvailable/components/CompanyDriverCard";

export default function DriverSheduleScreen() {

  const { id, origin, destination } = useLocalSearchParams();
  const { data, isLoading, error } = useCompanyTenant(
    {
      type: "INDEPENDIENTE" as CompanyType,
      routeId: id as string,
    }
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [markedDates, setMarkedDates] = useState<{ [key: string]: any }>({});
  const [selectedDriver, setSelectedDriver] = useState<CompanyResponse | null>(
    null
  );

  const handleDriverPress = (driver: CompanyResponse) => {
    setSelectedDriver(driver);
    setModalVisible(true);
  };

  const handleDayPress = (day: DateData) => {
    setMarkedDates({
      [day.dateString]: {
        selected: true,
        selectedColor: colors.primary,
        customStyles: {
          container: { backgroundColor: colors.primary, borderRadius: 8 },
          text: { color: "white", fontWeight: "bold" },
        },
      },
    });
    setSelectedDate(day.dateString);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedDriver(null);
    setSelectedDate("");
    setMarkedDates({});
  };

  const handleSearchReservations = () => {
    if (selectedDate && selectedDriver) {
      router.push({
        pathname: "/Shedule/driver/DriverReservationsScreen",
        params: {
          id: id,
          date: selectedDate,
          origin: origin,
          destination: destination,
          company: selectedDriver.id,
        },
      });
      handleCloseModal();
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Header
          title="Conductores Disponibles"
          white={true}
          onBackPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/(tabs)");
          }}
        />
        <LoadingState
          message="Buscando conductores"
          subMessage="Estamos encontrando las mejores opciones disponibles para tu viaje"
          primaryColor={colors.primary}
          indicatorType="modern"
          secondaryColor="#E8EDFF"
          indicatorSize="medium"
          centered={true}
          withBackgroundAnimation={true}
          speed={1.5}
          dimBackground={false}
        />

      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Header
          title="Conductores Disponibles"
          white={true}
          onBackPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/(tabs)");
          }}
        />
        <EmptyState
          title="Ocurrió un error"
          description="No pudimos cargar la lista de conductores. Inténtalo nuevamente."
          iconName="error-outline"
        />

      </View>
    );
  }

  // Verificar si no hay conductores
  const noDriversAvailable = !data || data.length === 0;

  return (
    <View style={styles.container}>
      <Header
        title="Conductores Disponibles"
        white={true}
        onBackPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace("/(tabs)");
        }}
      />

      {noDriversAvailable ? (
        <EmptyState
          title="No hay conductores disponibles en este momento"
          description="Por favor intenta nuevamente más tarde o ajusta tu búsqueda."
        />

      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <CompanyDriverCard
              name={item.name}
              photoUrl={item?.publicData?.logoUrl ?? null}
              score={item?.score?.average ?? undefined}
              onPress={() => handleDriverPress(item)}
            />
          )}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Modal calendario */}
      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleCloseModal}
              >
                <MaterialIcons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>
                {selectedDriver?.name || "Seleccionar Fecha"}
              </Text>
              <View style={styles.closeButtonPlaceholder} />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 30 }}
            >
              <View style={styles.calendarContainer}>
                <Calendar
                  current={new Date().toISOString().split("T")[0]}
                  onDayPress={handleDayPress}
                  markedDates={markedDates}
                  minDate={new Date().toISOString().split("T")[0]}
                  maxDate={
                    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                      .toISOString()
                      .split("T")[0]
                  }
                  markingType="custom"
                />
              </View>
            </ScrollView>

            {selectedDate && (
              <View style={styles.selectedDateContainer}>
                <Text style={styles.selectedDateLabel}>
                  Fecha seleccionada:
                </Text>
                <Text style={styles.selectedDateText}>
                  {formatDate(selectedDate)}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.searchButton,
                !selectedDate && styles.searchButtonDisabled,
              ]}
              onPress={handleSearchReservations}
              disabled={!selectedDate}
            >
              <Text style={styles.searchButtonText}>Ver Reservas</Text>
              <MaterialIcons
                name="search"
                size={20}
                color={colors.white}
                style={styles.searchIcon}
              />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa"
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: colors.text,
  },
  listContent: {
    padding: 16
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 16,
    color: colors.muted,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 22,
  },
  backButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  backButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "85%",
    paddingTop: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  closeButton: { padding: 4 },
  closeButtonPlaceholder: { width: 32 },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text,
    textAlign: "center",
    flex: 1,
  },
  calendarContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    margin: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    padding: 8,
  },
  selectedDateContainer: {
    backgroundColor: "#f0f8ff",
    padding: 16,
    borderRadius: 12,
    margin: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#2e86de",
  },
  selectedDateLabel: { fontSize: 14, color: "#666", marginBottom: 4 },
  selectedDateText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    textTransform: "capitalize",
  },
  searchButton: {
    flexDirection: "row",
    backgroundColor: colors.primary,
    margin: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  searchButtonDisabled: {
    backgroundColor: colors.muted,
  },
  searchButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "bold",
    marginRight: 8,
  },
  searchIcon: { marginLeft: 4 },
});