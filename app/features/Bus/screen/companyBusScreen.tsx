import EmptyState from "@/components/EmptyState";
import Header from "@/components/Header";
import LoadingState from "@/components/LoadingState";
import { colors } from "@/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Calendar, DateData } from "react-native-calendars";
import { useCompanyTenant } from "../hooks/useCompanyTenant";
import { CompanyResponse } from "../types/companyType";

const CompanyBusScreen: React.FC = () => {
  const { id, origin, destination } = useLocalSearchParams();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [markedDates, setMarkedDates] = useState<{ [key: string]: any }>({});
  const [selectedCompany, setSelectedCompany] =
    useState<CompanyResponse | null>(null);

  // Hook para obtener empresas
  const { data, isLoading, error } = useCompanyTenant({
    type: "EMPRESA",
    routeId: id as string,
  });

  const handleCompanyPress = (company: CompanyResponse) => {
    setSelectedCompany(company);
    setModalVisible(true);
  };

  const handleDayPress = (day: DateData) => {
    setMarkedDates({
      [day.dateString]: {
        selected: true,
        selectedColor: colors.primary,
        customStyles: {
          container: {
            backgroundColor: colors.primary,
            borderRadius: 8,
          },
          text: {
            color: "white",
            fontWeight: "bold",
          },
        },
      },
    });
    setSelectedDate(day.dateString);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedCompany(null);
    setSelectedDate("");
    setMarkedDates({});
  };

  const handleSearchBuses = () => {
    if (selectedDate && selectedCompany) {
      router.push({
        pathname: "/Shedule/company/typevehiculo",
        params: {
          id: id,
          date: selectedDate,
          company: selectedCompany.id,
          origin: origin,
          destination: destination,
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

  // Estado de carga
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Header title="Empresas disponibles" white={true} />
        <LoadingState
          message="Buscando empresas"
          subMessage="Estamos encontrando las mejores empresas para tu viaje"
          indicatorType="modern"
          primaryColor={colors.primary}
          indicatorSize="medium"
          centered={true}
          withBackgroundAnimation={true}
          speed={1.2}
          dimBackground={true}
        />
      </View>
    );
  }

  // Estado de error
  if (error) {
    return (
      <View style={styles.container}>
        <Header title="Empresas disponibles" white={true} />
        <EmptyState
          iconName="error-outline"
          title="Error al cargar"
          description="No se pudieron cargar las empresas. Por favor, intenta nuevamente."
        />

      </View>
    );
  }

  // Verificar si no hay empresas
  const noCompaniesAvailable = !data || data.length === 0;

  return (
    <View style={styles.container}>
      <Header title="Empresas disponibles" white={true} />

      {noCompaniesAvailable ? (
        // Mostrar estado vacío
        <EmptyState
          title="No hay empresas disponibles"
          description="No encontramos empresas disponibles para esta ruta en este momento."
        />
      ) : (
        // Mostrar lista de empresas
        <View style={styles.containerEmpresa}>
          <Text style={styles.subtitle}>Selecciona una empresa:</Text>

          <FlatList
            data={data ?? []}
            keyExtractor={(item: CompanyResponse) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.companyCard}
                onPress={() => handleCompanyPress(item)}
              >
                <View style={styles.logoContainer}>
                  {item.publicData?.logoUrl ? (
                    <Image
                      source={{ uri: item.publicData.logoUrl }}
                      style={styles.companyLogo}
                    />
                  ) : (
                    <MaterialIcons
                      name="business"
                      size={40}
                      color={colors.primary}
                    />
                  )}
                </View>

                <View style={styles.companyInfo}>
                  <Text style={styles.companyName}>{item.name}</Text>
                  <View style={styles.ratingContainer}>
                    <MaterialIcons name="star" size={16} color={colors.warning} />
                    <Text style={styles.ratingText}>
                      {item.score?.average?.toFixed(1) ?? "N/A"}
                    </Text>
                  </View>
                </View>

                <MaterialIcons
                  name="chevron-right"
                  size={24}
                  color={colors.primary}
                />
              </TouchableOpacity>
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        </View>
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
                {selectedCompany?.name || "Seleccionar Fecha"}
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
              onPress={handleSearchBuses}
              disabled={!selectedDate}
            >
              <Text style={styles.searchButtonText}>Buscar Buses</Text>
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
};

// Estilos actualizados
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  containerEmpresa: {
    flex: 1,
    padding: 20,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.muted,
    marginBottom: 20,
    marginLeft: 5,
  },
  listContent: {
    paddingBottom: 20,
  },
  companyCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    marginBottom: 12,
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    shadowColor: colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 1,
    borderColor: colors.lightPurple,
  },
  logoContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 5,
    shadowColor: colors.black,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  companyLogo: {
    width: 48,
    height: 48,
    borderRadius: 10,
  },
  companyInfo: {
    flex: 1,
    marginLeft: 16,
  },
  companyName: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 14,
    color: colors.muted,
    marginLeft: 6,
    fontWeight: "600",
  },
  chevronContainer: {
    backgroundColor: colors.lightPurple,
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },

  // Estilos del modal actualizados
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
  closeButton: {
    padding: 4,
  },
  closeButtonPlaceholder: {
    width: 32,
  },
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
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    padding: 8,
  },
  calendarHeader: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    textTransform: "capitalize",
  },
  selectedDateContainer: {
    backgroundColor: "#f0f8ff",
    padding: 16,
    borderRadius: 12,
    margin: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#2e86de",
  },
  selectedDateLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  selectedDateText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    textTransform: "capitalize",
  },
  // Estilos para el botón Buscar
  searchButton: {
    flexDirection: "row",
    backgroundColor: colors.primary,
    margin: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  searchButtonDisabled: {
    backgroundColor: colors.muted,
    shadowColor: colors.muted,
  },
  searchButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "bold",
    marginRight: 8,
  },
  searchIcon: {
    marginLeft: 4,
  },
});

export default CompanyBusScreen;