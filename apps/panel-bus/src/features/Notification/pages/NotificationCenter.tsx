import {
  AttachMoney as AttachMoneyIcon,
  DirectionsCar as CarIcon,
  CheckCircle as CheckCircleIcon,
  CircleNotifications as CircleNotificationsIcon,
  EventAvailable as EventAvailableIcon,
  Error as ErrorIcon,
  FilterList as FilterIcon,
  Info as InfoIcon,
  Notifications as NotificationsIcon,
  Person as PersonIcon,
  ReportProblem as ReportProblemIcon,
  Search as SearchIcon,
  StarHalf as StarHalfIcon,
  Star as StarIcon,
  ThumbDown as ThumbDownIcon,
  ThumbUp as ThumbUpIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import { Bell, BellOff, Check, FilterX } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification, useReadNotification } from "../hook/useNotification";
import { formatDateNoti } from "../../../utils/formatDate";
import type {
  Notification,
  NotificationType,
} from "../types/notification.type";

const notificationTypes: NotificationType[] = [
  "Common",
  "System",
  "Alert",
  "Warning",
  "Info",
  "Payment",
  "Reservation",
  "ReservationRating",
  "driver_verified",
  "driver_low_rating",
  "user_low_rating",
  "bad_rating",
  "good_rating",
  "new_feature",
  "system_alert",
  "promotion",
];

// Componente de notificación individual
const NotificationListItem = ({
  notification,
  markReadId,
}: {
  notification: Notification;
  markReadId: (id: string) => void;
}) => {
  const theme = useTheme();
  const navigate = useNavigate();

  const getVisual = () => {
    const iconSx = (color: string) => ({ fontSize: 22, color });

    switch (notification.type) {
      case "Common":
        return {
          icon: <CheckCircleIcon sx={iconSx(theme.palette.success.main)} />,
          color: theme.palette.success.main,
          label: "General",
        };
      case "System":
      case "system_alert":
        return {
          icon: <ErrorIcon sx={iconSx(theme.palette.error.main)} />,
          color: theme.palette.error.main,
          label: "Sistema",
        };
      case "Alert":
        return {
          icon: <WarningIcon sx={iconSx(theme.palette.warning.main)} />,
          color: theme.palette.warning.main,
          label: "Alerta",
        };
      case "Warning":
        return {
          icon: <ReportProblemIcon sx={iconSx(theme.palette.warning.main)} />,
          color: theme.palette.warning.main,
          label: "Advertencia",
        };
      case "Info":
        return {
          icon: <InfoIcon sx={iconSx(theme.palette.info.main)} />,
          color: theme.palette.info.main,
          label: "Información",
        };
      case "Payment":
        return {
          icon: <AttachMoneyIcon sx={iconSx(theme.palette.success.main)} />,
          color: theme.palette.success.main,
          label: "Pago",
        };
      case "Reservation":
        return {
          icon: <EventAvailableIcon sx={iconSx(theme.palette.primary.main)} />,
          color: theme.palette.primary.main,
          label: "Reserva",
        };
      case "ReservationRating":
        return {
          icon: <StarIcon sx={iconSx(theme.palette.secondary.main)} />,
          color: theme.palette.secondary.main,
          label: "Calificación",
        };
      case "driver_verified":
        return {
          icon: <CheckCircleIcon sx={iconSx(theme.palette.success.main)} />,
          color: theme.palette.success.main,
          label: "Verificación",
        };
      case "driver_low_rating":
      case "user_low_rating":
        return {
          icon: <WarningIcon sx={iconSx(theme.palette.warning.main)} />,
          color: theme.palette.warning.main,
          label: "Baja puntuación",
        };
      case "bad_rating":
        return {
          icon: <ThumbDownIcon sx={iconSx(theme.palette.error.main)} />,
          color: theme.palette.error.main,
          label: "Calificación baja",
        };
      case "good_rating":
        return {
          icon: <ThumbUpIcon sx={iconSx(theme.palette.success.main)} />,
          color: theme.palette.success.main,
          label: "Buena calificación",
        };
      case "new_feature":
        return {
          icon: <StarIcon sx={iconSx(theme.palette.info.main)} />,
          color: theme.palette.info.main,
          label: "Novedad",
        };
      case "promotion":
        return {
          icon: <StarHalfIcon sx={iconSx(theme.palette.secondary.main)} />,
          color: theme.palette.secondary.main,
          label: "Promoción",
        };
      default:
        return {
          icon: <CircleNotificationsIcon sx={iconSx(theme.palette.info.main)} />,
          color: theme.palette.info.main,
          label: "General",
        };
    }
  };
  const visual = getVisual();

  return (
    <div
      className="flex items-start p-4 mb-2 rounded-lg transition-colors border hover:bg-opacity-50 cursor-pointer"
      onClick={() => navigate(`/notifications/${notification.id}`)}
      style={{
        backgroundColor: notification.read
          ? theme.palette.background.paper
          : theme.palette.mode === "dark"
          ? theme.palette.background.default
          : theme.palette.background.paper,
        borderColor: notification.read ? theme.palette.divider : visual.color,
        borderLeft: `4px solid ${
          notification.read ? theme.palette.divider : visual.color
        }`,
      }}
    >
      <div className="flex-shrink-0 mr-3">
        <div
          className="flex items-center justify-center w-10 h-10 rounded-full"
          style={{
            backgroundColor: notification.read
              ? theme.palette.mode === "dark"
                ? theme.palette.background.default
                : theme.palette.background.paper
              : `${visual.color}20`,
          }}
        >
          {visual.icon}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start">
          <h3
            className="text-sm font-medium truncate"
            style={{
              color: notification.read
                ? theme.palette.text.secondary
                : theme.palette.text.primary,
            }}
          >
            {notification.title}
          </h3>
          <span
            className="text-xs ml-2 whitespace-nowrap"
            style={{ color: theme.palette.text.secondary }}
          >
            {formatDateNoti(notification.date)}
          </span>
        </div>

        <p
          className="text-sm mt-1"
          style={{
            color: notification.read
              ? theme.palette.text.secondary
              : theme.palette.text.primary,
          }}
        >
          {notification.message}
        </p>

        <div className="flex flex-wrap gap-2 mt-2">
          {notification.rating && (
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border"
              style={{
                backgroundColor:
                  theme.palette.mode === "dark"
                    ? "rgba(16, 185, 129, 0.2)"
                    : "rgba(16, 185, 129, 0.1)",
                color:
                  notification.rating > 3.5
                    ? theme.palette.success.main
                    : theme.palette.error.main,
                borderColor:
                  notification.rating > 3.5
                    ? theme.palette.success.main
                    : theme.palette.error.main,
              }}
            >
              <StarIcon className="w-3 h-3 mr-1" />
              {notification.rating.toFixed(1)}
            </span>
          )}

          {notification.actorName && (
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border"
              style={{
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
                borderColor: theme.palette.divider,
              }}
            >
              {notification.type.includes("driver") ? (
                <CarIcon className="w-3 h-3 mr-1" />
              ) : (
                <PersonIcon className="w-3 h-3 mr-1" />
              )}
              {notification.actorName}
            </span>
          )}

          <span
            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border"
            style={{
              backgroundColor: `${visual.color}18`,
              color: visual.color,
              borderColor: visual.color,
            }}
          >
            {visual.label}
          </span>
        </div>
      </div>

      <div className="ml-2 flex flex-col space-y-1">
        {!notification.read && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              markReadId(notification.id);
            }}
            className="p-1 transition-colors cursor-pointer"
            style={{
              color: theme.palette.text.secondary,
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.color = theme.palette.primary.main)
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.color = theme.palette.text.secondary)
            }
            title="Marcar como leída"
          >
            <CheckCircleIcon style={{ fontSize: "1rem" }} />
          </button>
        )}
      </div>
    </div>
  );
};

// Función para obtener etiqueta del tipo
const getTypeLabel = (type: NotificationType) => {
  switch (type) {
    case "Common":
      return "General";
    case "System":
      return "Sistema";
    case "Alert":
      return "Alerta";
    case "Warning":
      return "Advertencia";
    case "Info":
      return "Información";
    case "Payment":
      return "Pago";
    case "Reservation":
      return "Reserva";
    case "ReservationRating":
      return "Calificación";
    case "driver_verified":
      return "Verificación";
    case "driver_low_rating":
      return "Baja puntuación";
    case "user_low_rating":
      return "Baja puntuación";
    case "bad_rating":
      return "Calificación";
    case "good_rating":
      return "Calificación";
    case "new_feature":
      return "Novedad";
    case "system_alert":
      return "Sistema";
    case "promotion":
      return "Promoción";
    default:
      return "General";
  }
};

// Vista principal de todas las notificaciones
const NotificationsView = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
  const [searchText, setSearchText] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<NotificationType[]>([]);
  const { data: notifications = [] } = useNotification();
  const { mutate: Read } = useReadNotification();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleFilterClick = () => {
    if (isFilterOpen === false) {
      setIsFilterOpen(true);
    } else {
      setIsFilterOpen(false);
    }
  };

  const toggleTypeFilter = (type: NotificationType) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };
  const markReadId = (id: string) => {
    Read(id);
  };

  // Filtrar notificaciones según los filtros seleccionados
  const filteredNotifications = notifications
    .filter((n) => activeTab === "all" || !n.read)
    .filter((n) => selectedTypes.length === 0 || selectedTypes.includes(n.type))
    .filter(
      (n) =>
        searchText === "" ||
        n.title.toLowerCase().includes(searchText.toLowerCase()) ||
        n.message.toLowerCase().includes(searchText.toLowerCase()) ||
        (n.actorName &&
          n.actorName.toLowerCase().includes(searchText.toLowerCase()))
    );

  return (
    <div
      className="mx-auto p-6 min-h-screen"
      style={{
        backgroundColor: theme.palette.background.default,
        color: theme.palette.text.primary,
      }}
    >
      <div className="flex items-center mb-6">
        <NotificationsIcon
          className="text-2xl mr-2"
          style={{ color: theme.palette.primary.main }}
        />
        <h1
          className="text-2xl font-bold"
          style={{ color: theme.palette.text.primary }}
        >
          Notificaciones
        </h1>
      </div>

      {/* Barra de herramientas */}
      <div
        className="rounded-lg shadow-sm p-4 mb-6 border"
        style={{
          backgroundColor: theme.palette.background.paper,
          borderColor: theme.palette.divider,
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <SearchIcon style={{ color: theme.palette.text.secondary }} />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border rounded-md leading-5 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 sm:text-sm"
              style={{
                backgroundColor: theme.palette.background.paper,
                borderColor: theme.palette.divider,
                color: theme.palette.text.primary,
              }}
              placeholder="Buscar notificaciones..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>

          <div className="relative">
            <button
              onClick={handleFilterClick}
              className="inline-flex items-center px-3 py-2 border rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer"
              style={{
                backgroundColor: theme.palette.background.paper,
                borderColor: theme.palette.divider,
                color: theme.palette.text.primary,
              }}
            >
              <FilterIcon className="mr-2" />
              Filtros
            </button>

            {isFilterOpen && (
              <div
                className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-10"
                style={{
                  backgroundColor: theme.palette.background.paper,
                  border: `1px solid ${theme.palette.divider}`,
                }}
              >
                <div className="py-1">
                  <div
                    className="px-4 py-2 text-xs font-semibold uppercase tracking-wider"
                    style={{ color: theme.palette.text.secondary }}
                  >
                    Tipos de notificación
                  </div>
                  {notificationTypes.map((type) => (
                    <button
                      key={type}
                      onClick={() => toggleTypeFilter(type)}
                      className="w-full text-left px-4 py-2 text-sm flex items-center cursor-pointer"
                      style={{
                        backgroundColor: selectedTypes.includes(type)
                          ? theme.palette.mode === "dark"
                            ? "rgba(30, 144, 255, 0.2)"
                            : "rgba(30, 144, 255, 0.1)"
                          : "transparent",
                        color: selectedTypes.includes(type)
                          ? theme.palette.primary.main
                          : theme.palette.text.primary,
                      }}
                    >
                      {selectedTypes.includes(type) ? (
                        <Check
                          className="mr-2 w-4 h-4"
                          style={{ color: theme.palette.primary.main }}
                        />
                      ) : (
                        <span className="w-4 h-4 mr-2"></span>
                      )}
                      {getTypeLabel(type)}
                    </button>
                  ))}
                  <div
                    className="border-t my-1"
                    style={{ borderColor: theme.palette.divider }}
                  ></div>
                  <button
                    onClick={() => setSelectedTypes([])}
                    className="w-full text-left px-4 py-2 text-sm flex items-center hover:bg-opacity-50 cursor-pointer"
                    style={{
                      color: theme.palette.primary.main,
                    }}
                  >
                    <FilterX className="w-4 h-4 mr-2" />
                    Limpiar filtros
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex space-x-2 ml-auto"></div>
        </div>
      </div>

      {/* Pestañas */}
      <div
        className="flex border-b mb-4"
        style={{ borderColor: theme.palette.divider }}
      >
        <button
          onClick={() => setActiveTab("all")}
          className="py-2 px-4 font-medium text-sm flex items-center border-b-2 cursor-pointer "
          style={{
            borderBottomColor:
              activeTab === "all" ? theme.palette.primary.main : "transparent",
            color:
              activeTab === "all"
                ? theme.palette.primary.main
                : theme.palette.text.secondary,
          }}
        >
          {activeTab === "all" ? (
            <Bell className="w-4 h-4 mr-2" />
          ) : (
            <BellOff className="w-4 h-4 mr-2" />
          )}
          Todas
          <span
            className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{
              backgroundColor:
                theme.palette.mode === "dark"
                  ? "rgba(55, 65, 81, 0.5)"
                  : "rgba(243, 244, 246, 1)",
              color: theme.palette.text.secondary,
            }}
          >
            {notifications.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("unread")}
          className="py-2 px-4 font-medium text-sm flex items-center border-b-2 cursor-pointer"
          style={{
            borderBottomColor:
              activeTab === "unread"
                ? theme.palette.primary.main
                : "transparent",
            color:
              activeTab === "unread"
                ? theme.palette.primary.main
                : theme.palette.text.secondary,
          }}
        >
          <Bell className="w-4 h-4 mr-2" />
          No leídas
          {unreadCount > 0 && (
            <span
              className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full cursor-pointer"
              style={{
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.background.paper,
              }}
            >
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Lista de notificaciones */}
      {filteredNotifications.length > 0 ? (
        <div className="space-y-3">
          {filteredNotifications.map((notification) => (
            <NotificationListItem
              key={notification.id}
              notification={notification}
              markReadId={markReadId}
            />
          ))}
        </div>
      ) : (
        <div
          className="text-center py-12 rounded-lg shadow-sm border"
          style={{
            backgroundColor: theme.palette.background.paper,
            borderColor: theme.palette.divider,
          }}
        >
          <CircleNotificationsIcon
            className="mx-auto w-12 h-12"
            style={{ color: theme.palette.text.disabled }}
          />
          <h3
            className="mt-2 text-lg font-medium"
            style={{ color: theme.palette.text.primary }}
          >
            No hay notificaciones
          </h3>
          <p
            className="mt-1 text-sm"
            style={{ color: theme.palette.text.secondary }}
          >
            {selectedTypes.length > 0 || searchText
              ? "Intenta con otros filtros o términos de búsqueda"
              : "No hay notificaciones para mostrar"}
          </p>
        </div>
      )}
    </div>
  );
};

export default NotificationsView;
