import { colors } from "@/theme/colors";
import React, { useRef } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface ChatItemProps {
  id: string;
  name: string;
  position?: string;
  lastMessage: string;
  time: string;
  unread: number;
  lastMessageIsMine?: boolean;
  lastMessageRead?: boolean;
  avatar: string;
  online?: "online" | "offline";
  userId?: string;
  onPress?: () => void;
}

const ChatItem: React.FC<ChatItemProps> = ({
  id,
  name,
  position,
  lastMessage,
  time,
  unread,
  lastMessageIsMine,
  lastMessageRead,
  avatar,
  online,
  onPress,
  userId,
}) => {
  const pressedRef = useRef(false); // 👈 referencia para bloquear toques rápidos

  const handlePress = () => {
    if (pressedRef.current) return; // 👈 si ya fue presionado, ignorar
    pressedRef.current = true;

    onPress?.();

    // liberar después de un pequeño delay
    setTimeout(() => {
      pressedRef.current = false;
    }, 1000); // ajusta el tiempo según necesites
  };

  const messageDate = new Date(time);
  const formattedTime = Number.isNaN(messageDate.getTime())
    ? ""
    : messageDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

  return (
    <TouchableOpacity style={styles.chatItem} onPress={handlePress}>
      <View style={styles.avatarContainer}>
        <Image source={{ uri: avatar }} style={styles.avatar} />
        <View
          style={[
            styles.onlineIndicator,
            {
              backgroundColor:
                online === "online" ? colors.success : colors.gray,
            },
          ]}
        />
        <Text
          style={{
            position: "absolute",
            bottom: -2,
            right: -2,
            fontSize: 10,
            color: colors.white,
          }}
        >
          {online === "online" ? "En línea" : "Desconectado"}
        </Text>
      </View>
      <View style={styles.chatContent}>
        <View style={styles.chatHeader}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.time}>{formattedTime}</Text>
        </View>
        <View style={styles.chatDetails}>
          <Text
            style={[styles.lastMessage, unread > 0 && styles.unreadMessage]}
            numberOfLines={1}
          >
            {lastMessage}
          </Text>
          {unread > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{unread}</Text>
            </View>
          )}
          {lastMessageIsMine && (
            <Text
              style={[
                styles.readStatus,
                lastMessageRead && styles.readStatusConfirmed,
              ]}
            >
              {lastMessageRead ? "✓✓" : "✓"}
            </Text>
          )}
        </View>
        <Text style={styles.position}>{position}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chatItem: {
    flexDirection: "row",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatarContainer: {
    position: "relative",
    marginRight: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.light,
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 15,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.white,
  },
  chatContent: {
    flex: 1,
    justifyContent: "center",
  },
  chatHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  time: {
    fontSize: 12,
    color: colors.muted,
  },
  chatDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  lastMessage: {
    fontSize: 14,
    color: colors.muted,
    flex: 1,
    marginRight: 8,
  },
  unreadMessage: {
    color: colors.text,
    fontWeight: "500",
  },
  unreadBadge: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  unreadText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "bold",
    paddingHorizontal: 6,
  },
  readStatus: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600",
  },
  readStatusConfirmed: {
    color: colors.primary,
  },
  position: {
    fontSize: 12,
    color: colors.muted,
  },
});

export default ChatItem;
