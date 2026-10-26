import {
  AttachMoney as AttachMoneyIcon,
  DirectionsCar as CarIcon,
  CheckCircle as CheckCircleIcon,
  CircleNotifications as CircleNotificationsIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Person as PersonIcon,
  ReportProblem as ReportProblemIcon,
  Star as StarIcon,
  Warning as WarningIcon,
  EventAvailable as EventAvailableIcon,
} from "@mui/icons-material";
import {
  Avatar,
  Box,
  Button,
  Chip,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import type { Notification } from "../../features/Notification/types/notification.type";
import { formatDate } from "../../utils/formatDate";


export const NotificationItem = ({
  notification,
  onMarkAsRead,
  onSelect,
}: {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onSelect?: () => void;
}) => {
  const theme = useTheme();
  const navigate = useNavigate();

  // Configuración de iconos
  const getIcon = () => {
    switch (notification.type) {
      case "Common":
        return <CheckCircleIcon className="text-green-500" />;
      case "System":
        return <ErrorIcon color="error" />;
      case "Alert":
        return <WarningIcon color="warning" />;
      case "Warning":
        return <ReportProblemIcon color="warning" />;
      case "Info":
        return <InfoIcon color="info" />;
      case "Payment":
        return <AttachMoneyIcon color="success" />;
      case "Reservation":
        return <EventAvailableIcon color="primary" />;
      case "ReservationRating":
        return <StarIcon color="secondary" />;
      default:
        return <CircleNotificationsIcon color="info" />;
    }
  };
  // Configuración de acciones
  const handleViewDriver = (alias: string) => {
    navigate(`/drivers?search=${encodeURIComponent(alias)}`);
  };

  const canOpenDriver =
    notification.type === "driver_verified" && Boolean(notification.actorName);

  const handleOpenDetail = () => {
    onSelect?.();
    navigate(`/notifications/${notification.id}`);
  };

  // Utilidades
  const getTrimmedMessage = (message: string) => {
    return message.length > 120 ? message.slice(0, 120) + "..." : message;
  };

  return (
    <ListItem
      alignItems="flex-start"
      onClick={handleOpenDetail}
      sx={{
        bgcolor: notification.read ? "background.paper" : "action.hover",
        border: "1px solid",
        borderColor: notification.read ? "divider" : "primary.light",
        borderRadius: 1,
        mb: 1,
        px: 1.25,
        py: 1,
        cursor: "pointer",
        "&:hover": {
          bgcolor: notification.read ? "action.hover" : "action.selected",
        },
      }}
    >
      {/* Avatar con icono */}
      <ListItemAvatar>
        <Avatar
          sx={{
            width: 36,
            height: 36,
            backgroundColor: notification.read
              ? theme.palette.mode === "dark"
                ? theme.palette.background.default
                : theme.palette.background.paper
              : theme.palette.mode === "dark"
                ? theme.palette.background.paper
                : theme.palette.background.default,
          }}
        >
          {getIcon()}
        </Avatar>
      </ListItemAvatar>

      {/* Contenido principal */}
      <ListItemText
        primary={
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              gap: 1,
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
              {!notification.read && (
                <Box
                  component="span"
                  sx={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    bgcolor: "primary.main",
                    flexShrink: 0,
                  }}
                />
              )}
              <Typography
                variant="body2"
                color={notification.read ? "text.secondary" : "text.primary"}
                sx={{ fontWeight: notification.read ? 500 : 700 }}
              >
                {notification.title}
              </Typography>
            </Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontSize: "0.7rem", whiteSpace: "nowrap" }}
            >
              {formatDate(notification.date)}
            </Typography>
          </Box>
        }
        secondary={
          <>
            {/* Mensaje de la notificación */}
            <Typography
              component="span"
              variant="body2"
              color={notification.read ? "text.secondary" : "text.primary"}
              sx={{
                display: "block",
                fontSize: "0.8rem",
                mt: 0.5,
                mb: 1,
                lineHeight: 1.35,
              }}
            >
              {getTrimmedMessage(notification.message)}
            </Typography>

            {/* Chips informativos */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 0.75,
              }}
            >
              {notification.rating && (
                <Chip
                  size="small"
                  icon={<StarIcon fontSize="small" />}
                  label={notification.rating.toFixed(1)}
                  color={notification.rating > 3.5 ? "success" : "error"}
                />
              )}
              {notification.actorName && (
                <Chip
                  size="small"
                  icon={
                    notification.type.includes("driver") ? (
                      <CarIcon fontSize="small" />
                    ) : (
                      <PersonIcon fontSize="small" />
                    )
                  }
                  label={notification.actorName}
                  variant="outlined"
                />
              )}

              {!notification.read ? (
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<CheckCircleIcon fontSize="small" />}
                  onClick={(event) => {
                    event.stopPropagation();
                    onMarkAsRead(notification.id);
                  }}
                  sx={{
                    ml: "auto",
                    fontSize: "0.72rem",
                    textTransform: "none",
                    minHeight: 28,
                    px: 1,
                  }}
                >
                  Marcar como leída
                </Button>
              ) : (
                <Chip
                  size="small"
                  icon={<CheckCircleIcon fontSize="small" />}
                  label="Leída"
                  variant="outlined"
                  sx={{ ml: "auto" }}
                />
              )}

              {canOpenDriver && (
                <Button
                  size="small"
                  variant="text"
                  onClick={(event) => {
                    event.stopPropagation();
                    handleViewDriver(notification.actorName!);
                  }}
                  sx={{
                    fontSize: "0.72rem",
                    textTransform: "none",
                    minHeight: 28,
                    px: 1,
                  }}
                >
                  Ver conductor
                </Button>
              )}
            </Box>
          </>
        }
      />
    </ListItem>
  );
};
