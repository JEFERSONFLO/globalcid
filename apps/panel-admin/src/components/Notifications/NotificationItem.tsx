import {
  DirectionsCar as CarIcon,
  CheckCircle as CheckCircleIcon,
  CircleNotifications as CircleNotificationsIcon,
  Close as CloseIcon,
  Error as ErrorIcon,
  Person as PersonIcon,
  StarHalf as StarHalfIcon,
  Star as StarIcon,
  ThumbDown as ThumbDownIcon,
  ThumbUp as ThumbUpIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import {
  Avatar,
  Box,
  Button,
  Chip,
  IconButton,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router";
import type { Notification } from "../../features/Notification/types/notification.type";
import { formatDate } from "../../utils/formatDate";

export const NotificationItem = ({
  notification,
  onMarkAsRead,
}: {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
}) => {
  const theme = useTheme();
  const navigate = useNavigate();

  // Configuración de iconos
  const getIcon = () => {
    switch (notification.type) {
      case "driver_verified":
        return <CheckCircleIcon className="text-green-500" />;
      case "driver_low_rating":
      case "user_low_rating":
        return <WarningIcon color="warning" />;
      case "bad_rating":
        return <ThumbDownIcon color="error" />;
      case "good_rating":
        return <ThumbUpIcon color="success" />;
      case "new_feature":
        return <StarIcon color="primary" />;
      case "system_alert":
        return <ErrorIcon color="error" />;
      case "promotion":
        return <StarHalfIcon color="secondary" />;
      default:
        return <CircleNotificationsIcon color="info" />;
    }
  };

  // Configuración de acciones
  const handleViewDriver = (alias: string) => {
    navigate(`/drivers?search=${encodeURIComponent(alias)}`);
  };

  const notificationActions: Record<
    string,
    { text: string; action?: () => void }
  > = {
    driver_verified: {
      text: "Ver conductor",
      action: () =>
        notification.actorName && handleViewDriver(notification.actorName),
    },
  };

  const { text, action } =
    notificationActions[notification.type] || notificationActions.default;

  const handleActionClick = () => {
    onMarkAsRead(notification.id);
    if (action) action();
  };

  const getActionText = () => {
    switch (notification.type) {
      case "driver_verified":
        return "Ver conductor";
      case "driver_low_rating":
      case "user_low_rating":
        return "Revisar";
      case "bad_rating":
        return "Ver detalles";
      case "good_rating":
        return "Ver perfil";
      default:
        return "Ver más";
    }
  };
  void getActionText;
  // Utilidades
  const getTrimmedMessage = (message: string) => {
    return message.length > 90 ? message.slice(0, 300) + "..." : message;
  };

  return (
    <ListItem
      alignItems="flex-start"
      sx={{
        bgcolor: notification.read ? "background.paper" : "action.hover",
        borderRadius: 1,
        mb: 1,
        "&:hover": {
          bgcolor: notification.read ? "action.hover" : "action.selected",
        },
      }}
    >
      {/* Avatar con icono */}
      <ListItemAvatar>
        <Avatar
          style={{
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
            display="flex"
            justifyContent="space-between"
            alignItems="flex-start"
          >
            <Typography
              variant="body2"
              fontWeight={notification.read ? "normal" : "bold"}
              color={notification.read ? "text.secondary" : "text.primary"}
            >
              {notification.title}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              fontSize="0.7rem"
            >
              {formatDate(new Date(notification.date))}
            </Typography>
          </Box>
        }
        secondary={
          <>
            {/* Mensaje de la notificación */}
            <Typography
              component="span"
              variant="body2"
              fontSize="0.8rem"
              color={notification.read ? "text.secondary" : "text.primary"}
              display="block"
              mb={1}
            >
              {getTrimmedMessage(notification.message)}
            </Typography>

            {/* Chips informativos */}
            <Box display="flex" gap={1} flexWrap="wrap">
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

              <IconButton
                size="small"
                onClick={() => onMarkAsRead(notification.id)}
                sx={{ visibility: notification.read ? "hidden" : "visible" }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
              <Button
                size="small"
                sx={{ fontSize: "0.7rem" }}
                onClick={handleActionClick}
              >
                {text}
              </Button>
            </Box>
          </>
        }
      />
    </ListItem>
  );
};
