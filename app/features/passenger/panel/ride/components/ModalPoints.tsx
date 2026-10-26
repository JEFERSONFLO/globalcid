import { colors } from "@/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import ModalConfirm from "./ModalConfirm";
type Route = {
  id: string;
  origin: string;
  driverNotice: boolean;
  originAddress: string;
  originStreetName: string;
};

type ModalPointsProps = {
  visible: boolean;
  onClose: () => void;
  route?: Route;
  reservationId: string;
  refreshTrip: () => Promise<void>;
};

export const ModalPoints = ({
  visible,
  onClose,
  route,
  reservationId,
  refreshTrip,
}: ModalPointsProps) => {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleNotifyDriver = async () => {
    setShowConfirmation(true);
  };

  const handleCancelNotification = () => {
    setShowConfirmation(false);
  };

  return (
    <>
      <Modal
        animationType="slide"
        transparent
        visible={visible}
        onRequestClose={onClose}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIconContainer}>
                <MaterialIcons
                  name="location-pin"
                  size={24}
                  color={colors.white}
                />
              </View>
              <Text style={styles.modalTitle}>Punto de Espera</Text>
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <MaterialIcons name="close" size={24} color={colors.muted} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.locationSection}>
                <Text style={styles.sectionLabel}>Ubicación principal</Text>
                <Text style={styles.locationText}>
                  {route?.origin || "Ubicación no especificada"}
                </Text>
              </View>

              {route?.originAddress && (
                <View style={styles.addressSection}>
                  <Text style={styles.sectionLabel}>Dirección</Text>
                  <View style={styles.addressRow}>
                    <MaterialIcons
                      name="location-on"
                      size={16}
                      color={colors.primary}
                      style={styles.icon}
                    />
                    <Text style={styles.addressText}>
                      {route.originAddress}
                    </Text>
                  </View>
                </View>
              )}

              {route?.originStreetName && (
                <View style={styles.addressSection}>
                  <Text style={styles.sectionLabel}>Calle</Text>
                  <View style={styles.addressRow}>
                    <MaterialIcons
                      name="directions"
                      size={16}
                      color={colors.primary}
                      style={styles.icon}
                    />
                    <Text style={styles.streetText}>
                      {route.originStreetName}
                    </Text>
                  </View>
                </View>
              )}

              {/* Mensaje de conductor notificado */}
              {route?.driverNotice === true && (
                <View style={styles.notificationStatus}>
                  <MaterialIcons
                    name="check-circle"
                    size={20}
                    color={colors.success}
                    style={styles.statusIcon}
                  />
                  <Text style={styles.notificationText}>
                    Conductor notificado - Ya estás en el punto de espera
                  </Text>
                </View>
              )}

              <View style={styles.instructionsSection}>
                <Text style={styles.instructions}>
                  Por favor dirígete a este punto para la espera. El conductor
                  te estará esperando en esta ubicación.
                </Text>
              </View>
            </View>

            <View style={styles.modalFooter}>
              {route?.driverNotice === false && (
                <TouchableOpacity
                  style={[styles.notifyButton, loading && { opacity: 0.6 }]}
                  onPress={handleNotifyDriver}
                  activeOpacity={0.8}
                  disabled={loading}
                >
                  <MaterialIcons
                    name="notifications"
                    size={20}
                    color={colors.white}
                    style={styles.buttonIcon}
                  />
                  <Text style={styles.notifyButtonText}>
                    {loading ? "Enviando..." : "Notificar al conductor"}
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={onClose}
                activeOpacity={0.8}
              >
                <Text style={styles.confirmButtonText}>Entendido</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ModalConfirm
        visible={showConfirmation}
        route={route}
        onClose={handleCancelNotification}
        reservationId={reservationId}
        refreshTrip={refreshTrip}
      />
    </>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: 20,
    width: "100%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalIconContainer: {
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  modalTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  // Secciones de ubicación
  locationSection: {
    marginBottom: 16,
  },
  addressSection: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.muted,
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  locationText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
    lineHeight: 22,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  icon: {
    marginTop: 2,
    marginRight: 8,
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
    lineHeight: 20,
  },
  streetText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  // Instrucciones
  instructionsSection: {
    marginBottom: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  instructions: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  // Recomendaciones
  tipsSection: {
    marginBottom: 8,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 12,
  },
  tipsList: {
    gap: 8,
  },
  tipItem: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  tipBullet: {
    fontSize: 14,
    color: colors.muted,
    marginRight: 8,
    lineHeight: 18,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: colors.muted,
    lineHeight: 18,
  },
  // Footer con botones
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 12,
  },
  notifyButton: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  buttonIcon: {
    marginRight: 8,
  },
  notifyButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
  confirmButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  confirmButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
  // Nuevos estilos para el estado de notificación
  notificationStatus: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.success + "15",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  statusIcon: {
    marginRight: 8,
  },
  notificationText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.success,
    flex: 1,
  },
  notifiedContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.success + "15",
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  notifiedText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.success,
    marginLeft: 8,
  },
});
