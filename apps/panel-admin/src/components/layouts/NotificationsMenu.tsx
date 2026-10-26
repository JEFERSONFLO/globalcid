import {
  Notifications as NotificationsIcon
} from "@mui/icons-material";
import {
  Badge,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  List,
  Menu,
  Tab,
  Tabs,
  Typography
} from "@mui/material";
import { useState } from "react";
import { useNotification } from "../../features/Notification/hook/useNotification";
import { NotificationItem } from "../Notifications/NotificationItem";


const NotificationCenter = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
  const open = Boolean(anchorEl);

  const { data: notifications = [], isLoading, isError } = useNotification();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleTabChange = (
    event: React.SyntheticEvent,
    newValue: "all" | "unread"
  ) => {
    event.stopPropagation();
    setActiveTab(newValue);
  };

  const markAsRead = (id: string) => {
    // Aquí deberías llamar a un endpoint para marcar como leído
    console.log("Marcar como leído", id);
  };

  const markAllAsRead = () => {
    // Igual, aquí iría un endpoint
    console.log("Marcar todas como leídas");
  };

  const filteredNotifications =
    activeTab === "unread"
      ? notifications.filter((n) => !n.read)
      : notifications;

  return (
    <Box>
      <IconButton
        size="large"
        color="inherit"
        onClick={handleClick}
        aria-label="notificaciones"
        aria-controls="notification-menu"
        aria-haspopup="true"
      >
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon className="text-blue-500" />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        id="notification-menu"
        open={open}
        onClose={handleClose}
        onClick={(e) => e.stopPropagation()}
        PaperProps={{
          elevation: 3,
          sx: {
            width: "400px",
            maxWidth: "100%",
            maxHeight: "80vh",
            overflow: "hidden",
          },
        }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <Card sx={{ border: "none", boxShadow: "none" }}>
          <CardContent sx={{ p: 0 }}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              p={2}
            >
              <Typography variant="subtitle1" fontWeight="bold">
                Notificaciones
              </Typography>
              {unreadCount > 0 && (
                <Button
                  size="small"
                  sx={{ fontSize: "0.7rem" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    markAllAsRead();
                  }}
                  disabled={unreadCount === 0}
                >
                  Marcar todas como leídas
                </Button>
              )}
            </Box>

            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              variant="fullWidth"
              sx={{ borderBottom: 1, borderColor: "divider" }}
            >
              <Tab
                label="Todas"
                value="all"
                onClick={(e) => e.stopPropagation()}
                sx={{ fontSize: "0.8rem", padding: "6px 12px" }}
              />
              <Tab
                label={
                  <Box display="flex" alignItems="center">
                    <Typography variant="body2" fontSize="0.8rem">
                      No leídas
                    </Typography>
                    {unreadCount > 0 && (
                      <Chip
                        label={unreadCount}
                        size="small"
                        color="error"
                        sx={{ ml: 1, fontSize: "0.6rem", height: "18px" }}
                      />
                    )}
                  </Box>
                }
                value="unread"
                onClick={(e) => e.stopPropagation()}
              />
            </Tabs>

            <Box sx={{ overflowY: "auto", maxHeight: "60vh" }}>
              <List sx={{ p: 0 }}>
                {isLoading ? (
                  <Box textAlign="center" p={3}>
                    <Typography variant="body2" color="text.secondary">
                      Cargando...
                    </Typography>
                  </Box>
                ) : isError ? (
                  <Box textAlign="center" p={3}>
                    <Typography variant="body2" color="error">
                      Error al cargar notificaciones
                    </Typography>
                  </Box>
                ) : filteredNotifications.length > 0 ? (
                  filteredNotifications.map((notification) => (
                    <NotificationItem
                      key={notification.id}
                      notification={notification}
                      onMarkAsRead={markAsRead}
                    />
                  ))
                ) : (
                  <Box textAlign="center" p={3}>
                    <Typography variant="body2" color="text.secondary">
                      No hay notificaciones{" "}
                      {activeTab === "unread" ? "no leídas" : ""}
                    </Typography>
                  </Box>
                )}
              </List>
            </Box>

            {filteredNotifications.length > 0 && (
              <>
                <Divider />
                <Box p={1} textAlign="center">
                  <Button
                    size="small"
                    sx={{ fontSize: "0.7rem" }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    Ver todas las notificaciones
                  </Button>
                </Box>
              </>
            )}
          </CardContent>
        </Card>
      </Menu>
    </Box>
  );
};

export default NotificationCenter;
