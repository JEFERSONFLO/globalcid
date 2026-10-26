import { IconSymbol } from "@/components/ui/IconSymbol";
import { useDriverMode } from "@/context/DriverModeContext";
import { colors } from "@/theme/colors";
import {
  Entypo,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";

import { Tabs } from "expo-router";
import { ColorValue, Platform, Pressable } from "react-native";
export default function TabLayout() {
  const { isDriverMode } = useDriverMode();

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
      icon: (color: ColorValue) => <Entypo name="chat" size={28} color={color} />,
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
      icon: (color: ColorValue) => <Entypo name="chat" size={28} color={color} />,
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
                tabBarIcon: ({ color }) => icon(color),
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
