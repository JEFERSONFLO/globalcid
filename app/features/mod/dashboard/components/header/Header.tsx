import { useDriverMode } from "@/context/DriverModeContext";
import { useUserMe } from "@/features/user/hooks/useUserMe";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Image,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
} from "react-native";

const Header = () => {
  const { setIsDriverMode } = useDriverMode();
  const { data, loading, error } = useUserMe();

  const handleSwitchToClientMode = () => {
    setIsDriverMode(false);
    router.push("/(tabs)");
  };

  const handleProfilePress = () => {
    // Aquí puedes agregar la navegación al perfil cuando sea necesario
    console.log("Profile pressed");
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Buenos días";
    if (hour < 19) return "Buenas tardes";
    return "Buenas noches";
  };

  const renderUserInfo = () => {
    if (loading) {
      return <ActivityIndicator size="small" color={colors.primary} />;
    }

    if (error) {
      return <Text style={styles.greeting}>Error al cargar usuario</Text>;
    }

    return (
      <>
        <Text style={styles.greeting}>
          {getGreeting()}, {data?.first_name ?? "Usuario"}
        </Text>
        <Text style={styles.subtitle}>Conductor</Text>
      </>
    );
  };

  return (
    <View style={styles.header}>
      {/* User Info Section */}
      <View style={styles.userInfoContainer}>
        {renderUserInfo()}
      </View>

      {/* Actions Section */}
      <View style={styles.headerActions}>
        <TouchableOpacity
          style={styles.modeSwitchButton}
          onPress={handleSwitchToClientMode}
          accessibilityLabel="Cambiar a modo pasajero"
          accessibilityRole="button"
        >
          <Ionicons 
            name="car-outline" 
            size={22} 
            color={colors.white} 
          />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.profileButton}
          onPress={handleProfilePress}
          accessibilityLabel="Perfil de usuario"
          accessibilityRole="button"
        >
          {data?.avatar ? (
            <Image
              source={{ uri: data.avatar }}
              style={styles.avatarImage}
              accessibilityLabel="Avatar del usuario"
            />
          ) : (
            <Ionicons 
              name="person-circle" 
              size={36} 
              color={colors.primary} 
            />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  userInfoContainer: {
    flex: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  greeting: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    fontWeight: "500",
  },
  modeSwitchButton: {
    marginRight: 12,
    padding: 8,
    backgroundColor: colors.primary,
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  profileButton: {
    padding: 4,
    borderRadius: 20,
    backgroundColor: colors.light,
  },
  avatarImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
});

export default Header;