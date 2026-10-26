import Header from "@/components/Header";
import { colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSessionHistory } from "../hooks/useSession";

export default function SessionHistoryScreen() {
  const { data: sessions, isLoading, isError, error } = useSessionHistory();

  const formatDate = (dateString: string) => {
    if (!dateString) return "Fecha no disponible";

    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Fecha inválida";

      const now = new Date();
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        return `Hoy, ${date.toLocaleTimeString("es-ES", {
          hour: "2-digit",
          minute: "2-digit",
        })}`;
      } else if (diffDays === 1) {
        return `Ayer, ${date.toLocaleTimeString("es-ES", {
          hour: "2-digit",
          minute: "2-digit",
        })}`;
      } else {
        return `${date.toLocaleDateString("es-ES", {
          day: "numeric",
          month: "short",
        })}, ${date.toLocaleTimeString("es-ES", {
          hour: "2-digit",
          minute: "2-digit",
        })}`;
      }
    } catch {
      return "Fecha inválida";
    }
  };

  const getDuration = (loginTime: string, isActive: boolean) => {
    if (!loginTime) return "0m";

    try {
      const login = new Date(loginTime);
      if (isNaN(login.getTime())) return "0m";

      const now = new Date();
      const diffMs = now.getTime() - login.getTime();
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

      if (isActive) {
        if (diffHours > 0) {
          return `Activo · ${diffHours}h ${diffMinutes}m`;
        }
        return `Activo · ${diffMinutes}m`;
      } else {
        if (diffHours > 0) {
          return `${diffHours}h ${diffMinutes}m`;
        }
        return `${diffMinutes}m`;
      }
    } catch {
      return "0m";
    }
  };

  const getStatus = (createdAt: string, isActive: boolean) => {
    if (isActive) return "activa";

    if (!createdAt) return "normal";

    try {
      const date = new Date(createdAt);
      if (isNaN(date.getTime())) return "normal";

      const now = new Date();
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) return "reciente";
      if (diffDays > 7) return "antiguo";
      return "normal";
    } catch {
      return "normal";
    }
  };

  const getDotColor = (status: string) => {
    switch (status) {
      case "activa":
        return "#4CAF50";
      case "reciente":
        return "#2196F3";
      case "antiguo":
        return "#9E9E9E";
      default:
        return "#FF9800";
    }
  };

  const getOSIcon = (deviceOS: string) => {
    if (!deviceOS) return "help";

    const os = deviceOS.toLowerCase();
    if (os.includes("android")) return "logo-android";
    if (os.includes("ios")) return "logo-apple";
    if (os.includes("windows")) return "logo-windows";
    return "help";
  };

  const getDeviceName = (brand: string, model: string, os: string) => {
    if (brand && model) {
      return `${brand} ${model}`;
    }
    if (brand) {
      return brand;
    }
    if (os) {
      return `Dispositivo ${os}`;
    }
    return "Dispositivo desconocido";
  };

  // Estados de carga y error
  if (isLoading) {
    return (
      <>
        <StatusBar
          backgroundColor={colors.white}
          barStyle="dark-content"
          translucent={false}
        />
        <Header
          title="Historial de Sesiones"
          subtitle="Registro cronológico de accesos"
          white={true}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Cargando sesiones...</Text>
        </View>
      </>
    );
  }

  if (isError) {
    return (
      <>
        <StatusBar
          backgroundColor={colors.white}
          barStyle="dark-content"
          translucent={false}
        />
        <Header
          title="Historial de Sesiones"
          subtitle="Registro cronológico de accesos"
          white={true}
        />
        <View style={styles.errorContainer}>
          <Ionicons name="warning-outline" size={48} color="#FF6B6B" />
          <Text style={styles.errorText}>Error al cargar el historial</Text>
          <Text style={styles.errorSubtext}>Intenta nuevamente más tarde</Text>
        </View>
      </>
    );
  }

  // Si no hay sesiones
  if (!sessions || sessions.length === 0) {
    return (
      <>
        <StatusBar
          backgroundColor={colors.white}
          barStyle="dark-content"
          translucent={false}
        />
        <Header
          title="Historial de Sesiones"
          subtitle="Registro cronológico de accesos"
          white={true}
        />
        <View style={styles.emptyContainer}>
          <Ionicons name="time-outline" size={48} color="#9E9E9E" />
          <Text style={styles.emptyText}>No hay sesiones registradas</Text>
          <Text style={styles.emptySubtext}>Tus sesiones aparecerán aquí</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <StatusBar
        backgroundColor={colors.white}
        barStyle="dark-content"
        translucent={false}
      />
      <Header
        title="Historial de Sesiones"
        subtitle="Registro cronológico de accesos"
        white={true}
      />
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        scrollEventThrottle={16}
      >
        <View style={styles.timelineContainer}>
          {sessions.map((session, index) => {
            // Validaciones para evitar errores con datos null/undefined
            if (!session || !session.loginLog) {
              return null; // Omitir sesiones inválidas
            }

            const isActive = session.is_active; // Nota: hay un typo en el nombre del campo
            const status = getStatus(session.created_at, isActive);
            const deviceName = getDeviceName(
              session.loginLog.device_brand,
              session.loginLog.device_model,
              session.loginLog.device_os
            );
            const os = session.loginLog.device_os || "Desconocido";
            const ipAddress = session.loginLog.ip_address || "IP no disponible";
            const userAgent =
              session.loginLog.user_agent || "Agente de usuario no disponible";

            return (
              <View
                key={session.id || `session-${index}`}
                style={styles.timelineItem}
              >
                {/* Línea vertical del timeline */}
                <View style={styles.timelineConnector}>
                  {index !== 0 && (
                    <View
                      style={[
                        styles.timelineLineTop,
                        { backgroundColor: getDotColor(status) },
                      ]}
                    />
                  )}

                  {/* Punto del timeline */}
                  <View
                    style={[
                      styles.timelineDot,
                      {
                        backgroundColor: getDotColor(status),
                        borderColor: isActive ? "#4CAF50" : "#fff",
                        borderWidth: isActive ? 2 : 3,
                      },
                    ]}
                  >
                    <Ionicons name={getOSIcon(os)} size={16} color="#fff" />
                    {isActive && <View style={styles.activePulse} />}
                  </View>

                  {index !== sessions.length - 1 && (
                    <View
                      style={[
                        styles.timelineLineBottom,
                        { backgroundColor: getDotColor(status) },
                      ]}
                    />
                  )}
                </View>

                {/* Tarjeta de sesión */}
                <View
                  style={[
                    styles.sessionCard,
                    isActive && styles.activeSessionCard,
                    status === "reciente" &&
                    !isActive &&
                    styles.recentSessionCard,
                  ]}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.deviceInfo}>
                      <View style={styles.deviceHeader}>
                        <Text style={styles.deviceName}>{deviceName}</Text>
                        {isActive && (
                          <View style={styles.activeBadge}>
                            <Ionicons
                              name="radio-button-on"
                              size={12}
                              color="#4CAF50"
                            />
                            <Text style={styles.activeText}>Activa ahora</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.sessionOS}>{os}</Text>
                    </View>
                    <Text
                      style={[
                        styles.sessionDuration,
                        isActive && styles.activeDuration,
                      ]}
                    >
                      {getDuration(session.loginLog.login_time, isActive)}
                    </Text>
                  </View>

                  <View style={styles.cardBody}>
                    <View style={styles.timeInfo}>
                      <View style={styles.timeBlock}>
                        <Ionicons
                          name="log-in-outline"
                          size={16}
                          color="#666"
                        />
                        <Text style={styles.infoText}>
                          {formatDate(session.loginLog.login_time)}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.metaInfo}>
                      <View style={styles.metaRow}>
                        <Ionicons
                          name="desktop-outline"
                          size={16}
                          color="#666"
                        />
                        <Text style={styles.infoText}>{ipAddress}</Text>
                      </View>
                      <View style={styles.metaRow}>
                        <Ionicons
                          name="browsers-outline"
                          size={16}
                          color="#666"
                        />
                        <Text style={styles.infoText} numberOfLines={1}>
                          {userAgent}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.securityNote}>
          <Ionicons name="shield-checkmark" size={20} color="#4CAF50" />
          <Text style={styles.securityText}>
            Todas tus sesiones están protegidas
          </Text>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 24,
    paddingBottom: 40,
  },
  timelineContainer: {
    paddingHorizontal: 16,
  },
  timelineItem: {
    flexDirection: "row",
    marginBottom: 20,
  },
  timelineConnector: {
    width: 40,
    alignItems: "center",
    position: "relative",
  },
  timelineDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: "relative",
  },
  activePulse: {
    position: "absolute",
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#4CAF50",
    opacity: 0.6,
  },
  timelineLineTop: {
    width: 3,
    height: 12,
    marginBottom: 2,
  },
  timelineLineBottom: {
    width: 3,
    flex: 1,
    marginTop: 2,
  },
  sessionCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  activeSessionCard: {
    borderLeftWidth: 4,
    borderLeftColor: "#4CAF50",
    backgroundColor: "#F8FFF8",
  },
  recentSessionCard: {
    borderLeftWidth: 4,
    borderLeftColor: "#2196F3",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceHeader: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  deviceName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
    marginRight: 8,
  },
  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F5E8",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4CAF50",
    marginLeft: 4,
  },
  sessionOS: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  sessionDuration: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    marginLeft: 8,
  },
  activeDuration: {
    color: "#4CAF50",
    fontWeight: "700",
  },
  cardBody: {
    flexDirection: "row",
    marginBottom: 12,
  },
  timeInfo: {
    flex: 1,
  },
  metaInfo: {
    flex: 1,
    marginLeft: 12,
  },
  timeBlock: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: "#666",
    marginLeft: 8,
    flex: 1,
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
    paddingHorizontal: 24,
  },
  securityText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 8,
  },
  // Nuevos estilos para estados
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.white,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.white,
    paddingHorizontal: 24,
  },
  errorText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: "600",
    color: "#FF6B6B",
    textAlign: "center",
  },
  errorSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.white,
    paddingHorizontal: 24,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: "600",
    color: "#666",
    textAlign: "center",
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
});
