import {
  ArrowBack as ArrowBackIcon,
  CalendarMonth as CalendarMonthIcon,
  CheckCircle as CheckCircleIcon,
  CircleNotifications as CircleNotificationsIcon,
  Person as PersonIcon,
  Star as StarIcon,
} from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";
import { useNavigate, useParams } from "react-router-dom";
import { formatDate } from "../../../utils/formatDate";
import { useNotification, useReadNotification } from "../hook/useNotification";

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) => {
  const theme = useTheme();

  if (value === undefined || value === null || value === "") return null;

  return (
    <div
      className="rounded border px-4 py-3"
      style={{
        backgroundColor: theme.palette.background.paper,
        borderColor: theme.palette.divider,
      }}
    >
      <div
        className="text-xs font-semibold uppercase"
        style={{ color: theme.palette.text.secondary }}
      >
        {label}
      </div>
      <div
        className="mt-1 break-words text-sm"
        style={{ color: theme.palette.text.primary }}
      >
        {value}
      </div>
    </div>
  );
};

const NotificationDetailPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { notificationId } = useParams();
  const { data: notifications = [], isLoading } = useNotification();
  const { mutate: markAsRead } = useReadNotification();

  const notification = notifications.find((item) => item.id === notificationId);

  return (
    <div
      className="min-h-screen p-6"
      style={{
        backgroundColor: theme.palette.background.default,
        color: theme.palette.text.primary,
      }}
    >
      <button
        onClick={() => navigate(-1)}
        className="mb-5 inline-flex items-center gap-2 rounded border px-3 py-2 text-sm font-medium"
        style={{
          backgroundColor: theme.palette.background.paper,
          borderColor: theme.palette.divider,
          color: theme.palette.text.primary,
        }}
      >
        <ArrowBackIcon style={{ fontSize: "1rem" }} />
        Volver
      </button>

      <div
        className="rounded-lg border p-6"
        style={{
          backgroundColor: theme.palette.background.paper,
          borderColor: theme.palette.divider,
        }}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-full"
              style={{
                backgroundColor: notification?.read
                  ? theme.palette.background.default
                  : `${theme.palette.primary.main}20`,
              }}
            >
              <CircleNotificationsIcon
                style={{ color: theme.palette.primary.main }}
              />
            </div>

            <div>
              <div
                className="text-xs font-semibold uppercase"
                style={{ color: theme.palette.text.secondary }}
              >
                Detalle de notificación
              </div>
              <h1 className="mt-1 text-2xl font-bold">
                {notification?.title ??
                  (isLoading ? "Cargando..." : "Notificación no encontrada")}
              </h1>
              <p
                className="mt-2 max-w-3xl text-sm"
                style={{ color: theme.palette.text.secondary }}
              >
                {notification?.message ??
                  "Por ahora se muestra el detalle usando el id recibido en la ruta. Cuando exista el endpoint por id, esta pantalla podrá cargar la información directamente desde la API."}
              </p>
            </div>
          </div>

          {notification && !notification.read && (
            <button
              onClick={() => markAsRead(notification.id)}
              className="inline-flex items-center justify-center gap-2 rounded px-4 py-2 text-sm font-semibold"
              style={{
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
              }}
            >
              <CheckCircleIcon style={{ fontSize: "1rem" }} />
              Marcar como leída
            </button>
          )}
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <DetailRow label="ID recibido" value={notificationId} />
          <DetailRow label="Tipo" value={notification?.type} />
          <DetailRow
            label="Estado"
            value={
              notification ? (notification.read ? "Leída" : "No leída") : "N/A"
            }
          />
          <DetailRow
            label="Fecha"
            value={notification ? formatDate(notification.date, "datetime") : ""}
          />
          <DetailRow label="Relacionado" value={notification?.relatedId} />
          <DetailRow label="Actor" value={notification?.actorName} />
          <DetailRow label="Calificación" value={notification?.rating} />
        </div>

        {notification && (
          <div
            className="mt-6 rounded border p-4"
            style={{
              backgroundColor: theme.palette.background.default,
              borderColor: theme.palette.divider,
            }}
          >
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <CalendarMonthIcon style={{ fontSize: "1rem" }} />
              Información completa
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <DetailRow label="Título" value={notification.title} />
              <DetailRow label="Mensaje" value={notification.message} />
              <DetailRow label="Tipo" value={notification.type} />
              <DetailRow label="ID" value={notification.id} />
              <DetailRow label="Actor" value={notification.actorName} />
              <DetailRow label="Relacionado" value={notification.relatedId} />
              <DetailRow
                label="Rating"
                value={
                  notification.rating !== undefined
                    ? notification.rating.toFixed(1)
                    : undefined
                }
              />
            </div>

            {(notification.actorName || notification.rating !== undefined) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {notification.actorName && (
                  <span
                    className="inline-flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium"
                    style={{
                      borderColor: theme.palette.divider,
                      color: theme.palette.text.primary,
                    }}
                  >
                    <PersonIcon style={{ fontSize: "0.9rem" }} />
                    {notification.actorName}
                  </span>
                )}
                {notification.rating !== undefined && (
                  <span
                    className="inline-flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium"
                    style={{
                      borderColor: theme.palette.divider,
                      color:
                        notification.rating > 3.5
                          ? theme.palette.success.main
                          : theme.palette.error.main,
                    }}
                  >
                    <StarIcon style={{ fontSize: "0.9rem" }} />
                    {notification.rating.toFixed(1)}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationDetailPage;
