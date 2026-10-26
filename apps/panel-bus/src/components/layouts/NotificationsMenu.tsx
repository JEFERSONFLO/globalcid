import {
  Notifications as NotificationsIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import { useTheme as useMuiTheme } from "@mui/material";
import { useState } from "react";
import {
  useNotification,
  useReadNotification,
} from "../../features/Notification/hook/useNotification";
import { NotificationItem } from "../Notifications/NotificationItem";
import { Check } from "lucide-react";

const NotificationCenter = () => {
  const theme = useMuiTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
  const open = Boolean(anchorEl);

  const { data: notifications = [], isLoading, isError } = useNotification();
  const { mutate: readNotification } = useReadNotification();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleTabChange = (tab: "all" | "unread") => {
    setActiveTab(tab);
  };

  const markAsRead = (id: string) => {
    readNotification(id);
  };

  const markAllAsRead = () => {
    notifications
      .filter((notification) => !notification.read)
      .forEach((notification) => readNotification(notification.id));
  };

  const filteredNotifications =
    activeTab === "unread"
      ? notifications.filter((n) => !n.read)
      : notifications;

  return (
    <div style={{ position: 'relative' }}>
      {/* Botón de notificaciones */}
      <button
        onClick={handleClick}
        style={{
          position: 'relative',
          padding: '0.5rem',
          borderRadius: '50%',
          border: 'none',
          cursor: 'pointer',
          backgroundColor: 'transparent',
          color: theme.palette.text.primary,
          transition: 'background-color 0.2s',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = theme.palette.action.hover;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
        aria-label="notificaciones"
      >
        <NotificationsIcon
          style={{
            fontSize: '1.5rem',
            color: theme.palette.primary.main,
          }}
        />
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '0.25rem',
              right: '0.25rem',
              minWidth: '1.25rem',
              height: '1.25rem',
              padding: '0 0.25rem',
              borderRadius: '50%',
              fontSize: '0.65rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.palette.error.main,
              color: '#fff',
            }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <>
          {/* Backdrop */}
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9998,
            }}
            onClick={handleClose}
          />

          {/* Menu */}
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 0.5rem)',
              right: 0,
              zIndex: 9999,
              width: '400px',
              maxWidth: 'calc(100vw - 2rem)',
              maxHeight: '80vh',
              backgroundColor: theme.palette.background.paper,
              borderRadius: '12px',
              boxShadow: theme.shadows[10],
              border: `1px solid ${theme.palette.divider}`,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.25rem',
                borderBottom: `1px solid ${theme.palette.divider}`,
              }}
            >
              <span
                style={{
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  color: theme.palette.text.primary,
                }}
              >
                Notificaciones
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {unreadCount > 0 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      markAllAsRead();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      border: 'none',
                      fontSize: '0.65rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      backgroundColor: 'transparent',
                      color: theme.palette.primary.main,
                      transition: 'background-color 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = theme.palette.action.hover;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <Check style={{ fontSize: '0.9rem' }} />
                    Marcar todas
                  </button>
                )}
                <button
                  onClick={handleClose}
                  style={{
                    padding: '0.25rem',
                    borderRadius: '4px',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: 'transparent',
                    color: theme.palette.text.secondary,
                    display: 'flex',
                    alignItems: 'center',
                    transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.palette.action.hover;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <CloseIcon style={{ fontSize: '1.1rem' }} />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div
              style={{
                display: 'flex',
                borderBottom: `1px solid ${theme.palette.divider}`,
                backgroundColor: theme.palette.background.default,
              }}
            >
              <button
                onClick={() => handleTabChange('all')}
                style={{
                  flex: 1,
                  padding: '0.5rem 0.75rem',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: activeTab === 'all' ? 600 : 400,
                  backgroundColor: activeTab === 'all'
                    ? 'transparent'
                    : 'transparent',
                  color: activeTab === 'all'
                    ? theme.palette.primary.main
                    : theme.palette.text.secondary,
                  borderBottom: activeTab === 'all'
                    ? `2px solid ${theme.palette.primary.main}`
                    : '2px solid transparent',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== 'all') {
                    e.currentTarget.style.backgroundColor = theme.palette.action.hover;
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== 'all') {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                Todas
              </button>
              <button
                onClick={() => handleTabChange('unread')}
                style={{
                  flex: 1,
                  padding: '0.5rem 0.75rem',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: activeTab === 'unread' ? 600 : 400,
                  backgroundColor: activeTab === 'unread'
                    ? 'transparent'
                    : 'transparent',
                  color: activeTab === 'unread'
                    ? theme.palette.primary.main
                    : theme.palette.text.secondary,
                  borderBottom: activeTab === 'unread'
                    ? `2px solid ${theme.palette.primary.main}`
                    : '2px solid transparent',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== 'unread') {
                    e.currentTarget.style.backgroundColor = theme.palette.action.hover;
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== 'unread') {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <span>No leídas</span>
                {unreadCount > 0 && (
                  <span
                    style={{
                      padding: '0.1rem 0.45rem',
                      borderRadius: '12px',
                      fontSize: '0.6rem',
                      fontWeight: 600,
                      backgroundColor: theme.palette.error.main,
                      color: '#fff',
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>

            {/* Lista de notificaciones */}
            <div
              style={{
                overflowY: 'auto',
                maxHeight: '60vh',
                flex: 1,
              }}
            >
              {isLoading ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '2rem',
                    color: theme.palette.text.secondary,
                  }}
                >
                  <div
                    style={{
                      width: '2rem',
                      height: '2rem',
                      margin: '0 auto 0.75rem',
                      border: `2px solid ${theme.palette.divider}`,
                      borderTopColor: theme.palette.primary.main,
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }}
                  />
                  <span style={{ fontSize: '0.875rem' }}>Cargando...</span>
                </div>
              ) : isError ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '2rem',
                    color: theme.palette.error.main,
                  }}
                >
                  <span style={{ fontSize: '0.875rem' }}>
                    Error al cargar notificaciones
                  </span>
                </div>
              ) : filteredNotifications.length > 0 ? (
                <div style={{ padding: '0.25rem 0' }}>
                  {filteredNotifications.map((notification) => (
                    <NotificationItem
                      key={notification.id}
                      notification={notification}
                      onMarkAsRead={markAsRead}
                      onSelect={handleClose}
                    />
                  ))}
                </div>
              ) : (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '2.5rem 1.5rem',
                    color: theme.palette.text.secondary,
                  }}
                >
                  <span style={{ fontSize: '0.875rem' }}>
                    {activeTab === 'unread'
                      ? 'No hay notificaciones no leídas 🎉'
                      : 'No hay notificaciones disponibles'}
                  </span>
                </div>
              )}
            </div>

            {/* Footer */}
            {filteredNotifications.length > 0 && (
              <>
                <div
                  style={{
                    borderTop: `1px solid ${theme.palette.divider}`,
                    padding: '0.5rem',
                    textAlign: 'center',
                  }}
                >
                  <button
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '4px',
                      border: 'none',
                      fontSize: '0.7rem',
                      cursor: 'pointer',
                      backgroundColor: 'transparent',
                      color: theme.palette.text.secondary,
                      transition: 'color 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.palette.primary.main;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.palette.text.secondary;
                    }}
                  >
                    Ver todas las notificaciones
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Animación de spin */}
          <style>
            {`
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}
          </style>
        </>
      )}
    </div>
  );
};

export default NotificationCenter;
