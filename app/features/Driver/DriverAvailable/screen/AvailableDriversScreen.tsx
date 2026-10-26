import CustomAlert from "@/components/CustomAlert";
import HeaderDriver from "@/components/HeaderDriver";
import { MyLocation } from "@/features/location/types/mylocation";
import * as Location from "expo-location";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import DriverCard from "../components/DriverCard";
import EmptyList from "../components/EmptyList";
import { useVehicles } from "../hooks/useDriverAvailable";
import { useValidLocation } from "../hooks/useValidLocation";
import { DriverLocationData } from "../services/Driver.location.service";
import { styles } from "../styles/availableDrivers.styles";
import { Driver } from "../types/props";

export default function AvailableDriversScreen() {
  const { id, origin, destination } = useLocalSearchParams();

  const routerId = String(id ?? "");
  const routerOrigin = String(origin ?? "");
  const routerDestination = String(destination ?? "");

  const { vehicles, loading, refresh } = useVehicles(
    100000000000,
    0,
    routerId
  );

  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [alertMessage, setAlertMessage] = useState("");
  const [showAlertValid, setShowAlertValid] = useState(false);
  const [driverLoading, setDriverLoading] = useState(false);

  const { updateLocation, loading: locationLoading } = useValidLocation();

  const handleDriverPress = async (driver: Driver) => {
    // 🔒 Previene errores y múltiples taps
    if (!driver || !driver.ownerId || driverLoading) return;

    try {
      setDriverLoading(true);

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        alert("Permiso de ubicación denegado");
        return;
      }

      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const locationData: MyLocation = {
        latitude: coords.latitude,
        longitude: coords.longitude,
      };

      const data: DriverLocationData = {
        driverId: driver.ownerId,
      };

      const response = await updateLocation(data, locationData);

      setSelectedDriver(driver);

      if (response?.isInRange === false) {
        setAlertMessage(
          `Aviso de Ubicación

Estás fuera del rango permitido para el viaje.
Debes acercarte al punto de espera donde el conductor te estará esperando para poder iniciar el viaje.

Distancia fuera del rango: ${response?.distance ?? "N/A"}

Punto de Espera:
Dirección: ${response?.data?.originAddress ?? "N/A"}
Calle: ${response?.data?.originStreetName ?? "N/A"}`
        );
        setShowAlertValid(true);
      } else {
        navigateToCarDetails(driver);
      }
    } catch (error) {
      console.error("Error en validación de ubicación:", error);
      alert("No se pudo actualizar tu ubicación.");
    } finally {
      setDriverLoading(false);
    }
  };

  const navigateToCarDetails = (driver: Driver) => {
    router.push({
      pathname: "/driver/CarDetails",
      params: {
        id: driver.ownerId,
        route: routerId,
        origin: routerOrigin,
        destination: routerDestination,
      },
    });
  };

  const handleAcceptOutOfRange = () => {
    if (!selectedDriver) return;
    setShowAlertValid(false);
    navigateToCarDetails(selectedDriver);
  };

  return (
    <>
      <ScrollView
        style={styles.wrapper}
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            tintColor="#000"
          />
        }
      >
        <HeaderDriver
          title="Conductores Disponibles"
          count={vehicles.length}
          singularLabel="conductor"
          pluralLabel="conductores"
          onBackPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace("/(tabs)");
            }
          }}
        />

        <FlatList<Driver>
          data={vehicles}
          renderItem={({ item }) => (
            <DriverCard
              item={item}
              onPress={() => handleDriverPress(item)}
            />
          )}
          keyExtractor={(item, index) =>
            String(item.ownerId ?? index)
          }
          contentContainerStyle={styles.listContainer}
          scrollEnabled={false}
          ListEmptyComponent={<EmptyList />}
        />

        <CustomAlert
          visible={showAlertValid}
          title="Aviso Importante"
          message={alertMessage}
          buttons={[
            {
              text: "Cancelar",
              onPress: () => {
                setShowAlertValid(false);
                setSelectedDriver(null);
              },
            },
            {
              text: "Continuar",
              mode: "success",
              onPress: handleAcceptOutOfRange,
            },
          ]}
          onClose={() => {
            setShowAlertValid(false);
            setSelectedDriver(null);
          }}
        />
      </ScrollView>

      <Modal
        transparent
        animationType="fade"
        visible={locationLoading || driverLoading}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.3)",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="large" color="#fff" />
        </View>
      </Modal>
    </>
  );
}
