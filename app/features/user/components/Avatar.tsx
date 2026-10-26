import { useWallet } from "@/context/WalletContext";
import { useSocket } from "@/context/WebSocketContext";
import { useUserMe } from "@/features/user/hooks/useUserMe";
import { colors } from "@/theme/colors";
import { FontAwesome5 } from "@expo/vector-icons";
import { ImageBackground, StyleSheet, View } from "react-native";

export default function Avatar() {
  const { data } = useUserMe();
  const { socket } = useSocket();
  const { isSubscribed } = useWallet();

  const isConnected = socket?.connected;

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{ uri: data?.avatar }}
        style={styles.logoPlaceholder}
        imageStyle={{ borderRadius: 9999 }}
      />

      {/* Insignia de suscripción */}
      {isSubscribed && (
        <View style={styles.subscriptionBadge}>
          <FontAwesome5 name="crown" size={12} color="black" />
        </View>
      )}

      {/* Indicador de conexión */}
      {isConnected ? (
        <View style={styles.connectedDot} />
      ) : (
        <View style={styles.disconnectedDot} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    width: 80,
    height: 80,
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: "hidden",
    backgroundColor: colors.dark, // fallback
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  connectedDot: {
    width: 16,
    height: 16,
    backgroundColor: colors.success,
    borderRadius: 8,
    position: "absolute",
    bottom: 2,
    right: 2,
    borderWidth: 2,
    borderColor: colors.light,
  },
  disconnectedDot: {
    width: 16,
    height: 16,
    backgroundColor: colors.dark,
    borderRadius: 8,
    position: "absolute",
    bottom: 2,
    right: 2,
    borderWidth: 2,
    borderColor: colors.light,
  },
  subscriptionBadge: {
    position: "absolute",
    top: -2,
    left: -2,
    backgroundColor: colors.warning,
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.light,
    zIndex: 10,
  },
  subscriptionText: {
    fontSize: 12,
    fontWeight: "bold",
  },
});
