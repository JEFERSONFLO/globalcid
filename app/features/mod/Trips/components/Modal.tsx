import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Image, Linking, Modal, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../styles/styles";
interface ModalsProps {
  modalVisible: boolean;
  setModalVisible: (visible: boolean) => void;
  selectedPassenger: any;
  handleViewLocation: () => void;
  handleConfirmPicked: () => void;
}

const Modals = ({
  modalVisible,
  setModalVisible,
  selectedPassenger,
  handleViewLocation,
  handleConfirmPicked,
}: ModalsProps) => {
  const chatView = (passenger: any) => {
    if (!passenger) return;
    router.push({
      pathname: "/(tabs)/mod/driver/chat/chat",
      params: {
        name: passenger.name,
      },
    });
  };
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={modalVisible}
      onRequestClose={() => {
        setModalVisible(!modalVisible);
      }}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Detalles del Pasajero</Text>
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          {selectedPassenger && (
            <View style={styles.passengerModalInfo}>
              <View style={styles.passengerModalAvatar}>
                <Image
                  source={
                    selectedPassenger?.avatar
                      ? { uri: selectedPassenger.avatar }
                      : {
                        uri: "https://cdn-icons-png.flaticon.com/512/847/847969.png",
                      }
                  }
                  style={{ width: 70, height: 70, borderRadius: 50 }}
                />
              </View>

              <Text style={styles.passengerModalName}>
                {selectedPassenger.name}
              </Text>

              <View style={styles.modalInfoItem}>
                <Ionicons name="call" size={20} color={colors.primary} />
                <TouchableOpacity
                  onPress={() => {
                    if (selectedPassenger?.phone) {
                      Linking.openURL(`tel:${selectedPassenger.phone}`);
                    }
                  }}
                >
                  <Text
                    style={[styles.modalInfoText, { color: colors.primary }]}
                  >
                    {selectedPassenger.phone}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalInfoItem}>
                <Ionicons name="person" size={20} color={colors.primary} />
                <Text style={styles.modalInfoText}>
                  {selectedPassenger.seats} asiento(s)
                </Text>
              </View>

              <View style={styles.modalInfoItem}>
                <Ionicons name="cash" size={20} color={colors.primary} />
                <Text style={styles.modalInfoText}>
                  Tarifa: S/ {Number(selectedPassenger.fare ?? 0).toFixed(2)}
                </Text>
              </View>

              <View style={styles.modalInfoItem}>
                <Ionicons name="location" size={20} color={colors.primary} />
                <View style={styles.addressContainer}>
                  <Text style={styles.modalInfoText}>
                    {selectedPassenger.address}
                  </Text>
                  {selectedPassenger.additionalInfo && (
                    <Text style={styles.additionalInfo}>
                      {selectedPassenger.additionalInfo}
                    </Text>
                  )}
                </View>
              </View>
              <View style={styles.modalInfoItem}>
                <TouchableOpacity
                  style={styles.locationButton}
                  onPress={() => chatView(selectedPassenger)}
                >
                  <Ionicons name="chatbubbles" size={20} color={colors.white} />
                  <Text style={styles.locationButtonText}>Chat</Text>
                </TouchableOpacity>
              </View>

              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  width: "auto",
                  gap: 10,
                }}
              >
                <TouchableOpacity
                  style={styles.locationButton}
                  onPress={handleConfirmPicked}
                >
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={colors.white} /*  */
                  />
                  <Text style={styles.locationButtonText}>Ya está a bordo</Text>
                </TouchableOpacity>
                {/*                 <TouchableOpacity
                  style={styles.locationButton}
                  onPress={handleViewLocation}
                >
                  <Ionicons name="map" size={20} color={colors.white} />
                  <Text style={styles.locationButtonText}>Ver Ubicación</Text>
                </TouchableOpacity> */}


              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default Modals;
