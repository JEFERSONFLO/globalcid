import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Calendar, DateData } from "react-native-calendars";

type Bus = {
  id: string;
  type: string;
  departure: string;
  arrival: string;
  price: string;
  seats: number;
};

type Company = {
  id: string;
  name: string;
  logo: any;
  rating: number;
  buses: Bus[];
};

type Props = {
  selectedCompany: Company;
  handleSelectBus: (bus: Bus) => void;
};

const SelectBus = ({ selectedCompany, handleSelectBus }: Props) => {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [markedDates, setMarkedDates] = useState<{ [key: string]: any }>({});

  // Función para manejar la selección de fecha
  const handleDayPress = (day: DateData) => {
    // Crear nuevo objeto con solo la fecha seleccionada
    const newMarkedDates: { [key: string]: any } = {
      [day.dateString]: {
        selected: true,
        selectedColor: "#2e86de",
        customStyles: {
          container: {
            backgroundColor: "#2e86de",
            borderRadius: 8,
          },
          text: {
            color: "white",
            fontWeight: "bold",
          },
        },
      },
    };

    setMarkedDates(newMarkedDates);
    setSelectedDate(day.dateString);

    // Seleccionar el primer bus disponible después de seleccionar fecha
    if (selectedCompany.buses.length > 0) {
      handleSelectBus(selectedCompany.buses[0]);
    }
  };

  // Formatear fecha en español
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <View style={styles.container}>
      {/* Calendario */}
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
          theme={{
            backgroundColor: "#ffffff",
            calendarBackground: "#ffffff",
            textSectionTitleColor: "#333",
            selectedDayBackgroundColor: "#2e86de",
            selectedDayTextColor: "#ffffff",
            todayTextColor: "#2e86de",
            dayTextColor: "#333",
            textDisabledColor: "#d9e1e8",
            dotColor: "#2e86de",
            selectedDotColor: "#ffffff",
            arrowColor: "#2e86de",
            monthTextColor: "#333",
            textDayFontWeight: "500",
            textMonthFontWeight: "bold",
            textDayHeaderFontWeight: "600",
            textDayFontSize: 14,
            textMonthFontSize: 16,
            textDayHeaderFontSize: 12,
          }}
          markingType={"custom"}
          renderHeader={(date) => {
            const headerDate = new Date(date);
            return (
              <Text style={styles.calendarHeader}>
                {headerDate.toLocaleDateString("es-ES", {
                  month: "long",
                  year: "numeric",
                })}
              </Text>
            );
          }}
        />
      </View>

      {/* Fecha seleccionada */}
      {selectedDate && (
        <View style={styles.selectedDateContainer}>
          <Text style={styles.selectedDateLabel}>Fecha seleccionada:</Text>
          <Text style={styles.selectedDateText}>
            {formatDate(selectedDate)}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 16,
  },
  calendarContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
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
});

export default SelectBus;
