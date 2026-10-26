import Header from "@/components/Header";
import { router } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const NotificationsCenter = () => {
  // Datos falsos de notificaciones
  const notifications = [
    {
      id: 1,
      type: "rating",
      title: "Nueva calificación",
      message: "Juan Pérez te ha calificado con 5 estrellas",
      time: "Hace 2 horas",
      read: false,
      icon: "⭐",
    },
    {
      id: 2,
      type: "arrival",
      title: "Viaje completado",
      message: "Tu pasajero ha llegado a su destino",
      time: "Hace 5 horas",
      read: true,
      icon: "🏁",
    },
    {
      id: 3,
      type: "cancellation",
      title: "Viaje cancelado",
      message: "María López ha cancelado su viaje programado",
      time: "Ayer, 14:30",
      read: true,
      icon: "❌",
    },
    {
      id: 4,
      type: "account",
      title: "Estado de cuenta",
      message: "Tu cuenta ha sido verificada exitosamente",
      time: "Ayer, 09:15",
      read: false,
      icon: "✅",
    },
    {
      id: 5,
      type: "payment",
      title: "Pago recibido",
      message: "Has recibido S/35.00 por tu último viaje",
      time: "15/06/2023",
      read: true,
      icon: "💰",
    },
    {
      id: 6,
      type: "warning",
      title: "Cuenta suspendida",
      message:
        "Tu cuenta ha sido suspendida temporalmente. Contacta con soporte.",
      time: "14/06/2023",
      read: false,
      icon: "⚠️",
    },
    {
      id: 7,
      type: "promotion",
      title: "Nueva promoción",
      message: "20% de descuento en tu próximo viaje con el código VERANO20",
      time: "12/06/2023",
      read: true,
      icon: "🎉",
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <Header
        title="Notificaciones"
        subtitle="Tienes 3 notificaciones nuevas"
        onBackPress={() => router.back()}
      />

      {/* Filtros */}
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          <TouchableOpacity style={[styles.filterButton, styles.filterActive]}>
            <Text style={[styles.filterText, styles.filterTextActive]}>
              Todas
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterText}>Viajes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterText}>Pagos</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterText}>Cuenta</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterText}>Promociones</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Lista de notificaciones */}
      <ScrollView style={styles.notificationsContainer}>
        {notifications.map((notification) => (
          <TouchableOpacity
            key={notification.id}
            style={[
              styles.notificationCard,
              !notification.read && styles.unreadNotification,
            ]}
            activeOpacity={0.8}
          >
            <View style={styles.notificationIcon}>
              <Text style={styles.iconText}>{notification.icon}</Text>
            </View>

            <View style={styles.notificationContent}>
              <Text style={styles.notificationTitle}>{notification.title}</Text>
              <Text style={styles.notificationMessage}>
                {notification.message}
              </Text>
              <Text style={styles.notificationTime}>{notification.time}</Text>
            </View>

            {!notification.read && <View style={styles.unreadBadge} />}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8f8f8",
    paddingBottom: 90,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#000",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },
  headerAction: {
    color: "#ccc",
    fontSize: 15,
    fontWeight: "500",
    height: 20,
  },
  filterContainer: {
    paddingHorizontal: 15,
    paddingVertical: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    maxHeight: "auto",
    height: 80,
    textAlign: "center",
  },
  filterButton: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    marginRight: 10,
  },
  filterActive: {
    backgroundColor: "#000",
  },
  filterText: {
    color: "#666",
    fontWeight: "500",
    fontSize: 14,
  },
  filterTextActive: {
    color: "#fff",
  },
  notificationsContainer: {
    flex: 1,
    padding: 15,
    height: 150,
  },
  notificationCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    alignItems: "flex-start",
    position: "relative",
  },
  unreadNotification: {
    borderLeftWidth: 4,
    borderLeftColor: "#000",
  },
  notificationIcon: {
    padding: 10,
    borderRadius: 100,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  iconText: {
    fontSize: 18,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: "#555",
    marginBottom: 6,
    lineHeight: 20,
  },
  notificationTime: {
    fontSize: 12,
    color: "#999",
  },
  unreadBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#000",
    position: "absolute",
    top: 16,
    right: 16,
  },
  backButton: {
    padding: 4,
  },
});

export default NotificationsCenter;
