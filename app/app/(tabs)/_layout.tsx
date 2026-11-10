import { IconSymbol } from "@/components/ui/IconSymbol";
import { useDriverMode } from "@/context/DriverModeContext";
import { useChatSocket } from "@/context/sockets/ChatSocketProvider";
import { colors } from "@/theme/colors";
import {
  Entypo,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";

import { Tabs } from "expo-router";
import {
  ColorValue,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

// --- Botón SIN RIPPLE SOLO ANDROID ---
const NoRippleButton = (props: any) => {
  return (
    <Pressable
      {...props}
      android_ripple={Platform.OS === "android" ? null : undefined}
      style={({ pressed }) => [
        props.style,
        { opacity: pressed ? 0.7 : 1 }, // efecto suave
      ]}
    />
  );
};

export default function TabLayout() {
  const { isDriverMode } = useDriverMode();
  const { passengerUnreadCount, driverUnreadCount } = useChatSocket();
  const unreadByTab: Record<string, number> = {
    "mod/driver/chat/chat": driverUnreadCount,
    "mod/passenger/chat/chats": passengerUnreadCount,
  };

  const commonTabs = [
    {
      name: "index",
      title: "Inicio",
      icon: (color: ColorValue) => (
        <IconSymbol size={28} name="house.fill" color={color} />
      ),
      show: !isDriverMode,
    },
    {
      name: "mod/passenger/history/history",
      title: "Historial",
      icon: (color: ColorValue) => (
        <IconSymbol size={28} name="chart.bar.fill" color={color} />
      ),
      show: !isDriverMode,
    },
    {
      name: "mod/passenger/reservation/reservations",
      title: "Mis reservas",
      icon: (color: ColorValue) => (
        <IconSymbol size={28} name="ticket.fill" color={color} />
      ),
      show: !isDriverMode,
    },
    {
      name: "mod/passenger/chat/chats",
      title: "Chats",
      icon: (color: ColorValue) => (
        <Entypo name="chat" size={28} color={color} />
      ),
      show: !isDriverMode,
    },
    {
      name: "mod/passenger/profile/profile",
      title: "Mi perfil",
      icon: (color: ColorValue) => (
        <Ionicons name="person" size={28} color={color} />
      ),
      show: !isDriverMode,
    },
    {
      name: "mod/driver/dashboard/dashboard",
      title: "Panel conductor",
      icon: (color: ColorValue) => (
        <MaterialIcons name="dashboard" size={28} color={color} />
      ),
      show: isDriverMode,
    },
    {
      name: "mod/driver/history/rides",
      title: "Historial de viaje",
      icon: (color: ColorValue) => (
        <MaterialCommunityIcons name="google-maps" size={28} color={color} />
      ),
      show: isDriverMode,
    },
    {
      name: "mod/driver/chat/chat",
      title: "Chat Clientes",
      icon: (color: ColorValue) => (
        <Entypo name="chat" size={28} color={color} />
      ),
      show: isDriverMode,
    },
  ];

  const hiddenTabs = [
    "svg.component",
    "ActiveDevices",
    "DriverRideRequest",
    "AllTripRequestsScreen",
    "mod/driver/model/Model",
    "TestScreen",
  ];

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.dark,
        headerShown: false,
        tabBarButton: (props) => <NoRippleButton {...props} />,

        tabBarStyle: Platform.select({
          default: {
            height: 70,
            paddingTop: 10,
          },
        }),
      }}
    >
      {commonTabs.map(({ name, title, icon, show }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={
            show
              ? {
                  title,
                  tabBarIcon: ({ color }) =>
                    name in unreadByTab ? (
                      <View style={styles.chatIcon}>
                        {icon(color)}
                        {unreadByTab[name] > 0 && (
                          <View style={styles.unreadBadge}>
                            <Text style={styles.unreadText}>
                              {unreadByTab[name] > 99
                                ? "99+"
                                : unreadByTab[name]}
                            </Text>
                          </View>
                        )}
                      </View>
                    ) : (
                      icon(color)
                    ),
                  tabBarAccessibilityLabel:
                    name in unreadByTab && unreadByTab[name] > 0
                      ? `${title}, ${unreadByTab[name]} mensajes sin leer`
                      : title,
                }
              : { href: null }
          }
        />
      ))}

      {hiddenTabs.map((name) => (
        <Tabs.Screen key={name} name={name} options={{ href: null }} />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  chatIcon: {
    width: 34,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadBadge: {
    position: "absolute",
    top: -7,
    right: -13,
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    paddingHorizontal: 3,
    backgroundColor: colors.error,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadText: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: "700",
    color: "white",
  },
});
