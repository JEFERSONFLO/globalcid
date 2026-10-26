import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type NotificationItem = {
  id: string;
  title: string;
  body?: string;
  read?: boolean;
  createdAt?: string;
  senderUser?: {
    first_name: string;
    last_name: string;
    avatar?: string | null;
  };
};

type HeaderProps = {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  showNotificationIcon?: boolean;
  unreadCount?: number;
  notifications?: NotificationItem[];
  onNotificationPress?: () => void;
  notificationIconName?: keyof typeof Ionicons.glyphMap;
  notificationBadgeColor?: string;
  notificationIconColor?: string;
};

export default function HeaderNoti({
  title,
  subtitle,
  showBackButton = true,
  onBackPress,
  showNotificationIcon = false,
  unreadCount = 0,
  notifications = [],
  onNotificationPress,
  notificationIconName = "notifications",
  notificationBadgeColor = "red",
  notificationIconColor = "#fff",
}: HeaderProps) {
  const [modalVisible, setModalVisible] = useState(false);

  const handleNotificationPress = () => {
    setModalVisible(!modalVisible);
    if (onNotificationPress) onNotificationPress();
  };

  const renderNotificationItem = (item: NotificationItem) => {
    const fullName = item.senderUser
      ? `${item.senderUser.first_name} ${item.senderUser.last_name}`
      : "";
    return (
      <View
        style={[
          styles.notificationItem,
          !item.read && styles.unreadNotification,
        ]}
      >
        {item.senderUser?.avatar ? (
          <Image
            source={{ uri: item.senderUser.avatar }}
            style={styles.avatar}
          />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>{fullName.charAt(0)}</Text>
          </View>
        )}
        <View style={styles.notificationText}>
          <Text style={styles.notificationItemTitle}>{item.title}</Text>
          {item.body && (
            <Text style={styles.notificationItemDesc}>{item.body}</Text>
          )}
          {fullName !== "" && <Text style={styles.senderName}>{fullName}</Text>}
          {item.createdAt && (
            <Text style={styles.notificationDate}>
              {new Date(item.createdAt).toLocaleString()}
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        {showBackButton && (
          <TouchableOpacity
            onPress={onBackPress ?? (() => router.back())}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <View style={styles.backButtonCircle}>
              <Ionicons
                name="arrow-back"
                size={22}
                color="#fff"
                style={styles.backIcon}
              />
            </View>
          </TouchableOpacity>
        )}

        <View style={styles.titleContainer}>
          <Text style={styles.headerTitle}>{title}</Text>
          {subtitle && <Text style={styles.headerSubtitle}>{subtitle}</Text>}
        </View>

        {showNotificationIcon && (
          <TouchableOpacity
            style={styles.notificationIcon}
            onPress={handleNotificationPress}
          >
            <Ionicons
              name={notificationIconName}
              size={24}
              color={notificationIconColor}
            />
            {unreadCount > 0 && (
              <View
                style={[
                  styles.notificationBadge,
                  { backgroundColor: notificationBadgeColor },
                ]}
              >
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Modal de notificaciones */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.notificationsPanel}>
            <Text style={styles.notificationsTitle}>Notificaciones</Text>
            {notifications.length === 0 ? (
              <Text style={styles.emptyText}>No hay notificaciones</Text>
            ) : (
              <FlatList
                data={notifications}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => renderNotificationItem(item)}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 20,
    justifyContent: "center",
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  titleContainer: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 4,
    fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
  },
  headerSubtitle: {
    color: "#ccc",
    fontSize: 14,
    fontWeight: "500",
    opacity: 0.9,
  },
  backButton: { marginRight: 8 },
  backButtonCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  backIcon: { marginLeft: -2 },
  notificationIcon: { marginLeft: 12 },
  notificationBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-start",
    paddingTop: 80,
    paddingHorizontal: 16,
  },
  notificationsPanel: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    maxHeight: "70%",
  },
  notificationsTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    paddingVertical: 16,
  },
  notificationItem: {
    flexDirection: "row",
    padding: 12,
    marginBottom: 8,
    borderRadius: 10,
    backgroundColor: "#f9f9f9",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 2,
  },
  unreadNotification: {
    backgroundColor: "#e6f2ff",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#ccc",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
  },
  notificationText: {
    flex: 1,
  },
  notificationItemTitle: { fontWeight: "600", fontSize: 14 },
  notificationItemDesc: { fontSize: 12, color: "#666", marginTop: 2 },
  senderName: { fontSize: 12, color: "#999", marginTop: 2 },
  notificationDate: { fontSize: 10, color: "#bbb", marginTop: 2 },
});
