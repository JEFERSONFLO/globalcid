// components/dashboard/StatsCards.tsx
import { Box, useTheme } from "@mui/material";
import {
  People,
  CheckCircle,
  PauseCircle,
  PersonAdd,
  TrendingUp,
  TrendingDown,
} from "@mui/icons-material";

type Detail = {
  label: string;
  value: string | number;
  change: string; // "+5%" o "-3%"
  color?: string;
};

type Stat = {
  id: string;
  title: string;
  value: string | number;
  change: string; // "+10%" o "-2%"
  icon: any;
  color: string;
  bg: string;
  details?: Detail[];
};

type User = {
  id: string;
  status: string;
  joinDate: string;
  lastLogin?: string;
};

export function StatsCards({ users }: { users: User[] }) {
  const theme = useTheme();

  const total = users.length;
  const active = users.filter((u) => u.status === "Active").length;
  const inactive = users.filter((u) => u.status === "Suspended").length;
  const pending = users.filter((u) => u.status === "PENDING").length;

  // ejemplo de cálculo extra dinámico
  const nuevosHoy = users.filter(
    (u) => new Date(u.joinDate).toDateString() === new Date().toDateString()
  ).length;

  const stats: Stat[] = [
    {
      id: "total",
      title: "Total Usuarios",
      value: total,
      change: "+12%", // luego puedes conectar a métricas reales
      icon: People,
      color: "#3b82f6",
      bg: "rgba(59, 130, 246, 0.1)",
      details: [
        { label: "Nuevos hoy", value: nuevosHoy, change: "+8%" },
        { label: "Activos", value: active, change: "+5%" },
        { label: "Inactivos", value: inactive, change: "-2%" },
      ],
    },
    {
      id: "active",
      title: "Usuarios Activos",
      value: active,
      change: "+5%",
      icon: CheckCircle,
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.1)",
      details: [
        { label: "En línea", value: 120, change: "+3%" }, // ejemplo dummy
        { label: "Último día", value: 600, change: "+2%" },
        { label: "Última semana", value: 200, change: "+1%" },
      ],
    },
    {
      id: "inactive",
      title: "Usuarios Inactivos",
      value: inactive,
      change: "-3%",
      icon: PauseCircle,
      color: "#ef4444",
      bg: "rgba(239, 68, 68, 0.1)",
      details: [
        { label: "Suspendidos", value: inactive, change: "-2%" },
        { label: "Dormidos", value: 50, change: "-1%" },
        { label: "Otros", value: 30, change: "0%" },
      ],
    },
    {
      id: "pending",
      title: "Pendientes",
      value: pending,
      change: "-1%",
      icon: PersonAdd,
      color: "#f59e0b",
      bg: "rgba(245, 158, 11, 0.1)",
      details: [
        { label: "Verificación", value: 150, change: "-1%" },
        { label: "Onboarding", value: 30, change: "0%" },
        { label: "Otros", value: 20, change: "0%" },
      ],
    },
  ];

  return (
    <Box className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ id, title, value, change, icon: Icon, color, bg, details }) => (
        <Box
          key={id}
          className="rounded-lg border p-4 transition-all hover:shadow-sm"
          sx={{
            backgroundColor: theme.palette.background.paper,
            borderColor: theme.palette.divider,
            color: theme.palette.text.primary,
          }}
        >
          {/* Header */}
          <Box className="flex items-center justify-between">
            <h3
              className="text-xs font-medium uppercase tracking-wide"
              style={{ color: theme.palette.text.secondary }}
            >
              {title}
            </h3>
            <span
              className="flex items-center rounded-full px-2 py-1 text-xs font-medium"
              style={{ backgroundColor: bg, color }}
            >
              {change.startsWith("+") ? (
                <TrendingUp className="mr-1 h-3 w-3" />
              ) : (
                <TrendingDown className="mr-1 h-3 w-3" />
              )}
              {change}
            </span>
          </Box>

          {/* Valor + Icono */}
          <Box className="mt-3 flex items-center gap-3">
            <Box
              className="flex h-8 w-8 items-center justify-center rounded-full"
              style={{ backgroundColor: bg }}
            >
              <Icon className="h-4 w-4" style={{ color }} />
            </Box>
            <p className="text-xl font-bold">{value}</p>
          </Box>

          {/* Detalles extras */}
          {details && (
            <Box
              className="mt-3 pt-3 border-t"
              style={{ borderColor: theme.palette.divider }}
            >
              <div className="grid grid-cols-3 gap-2">
                {details.map((detail, index) => (
                  <div key={index} className="text-center">
                    <p
                      className="text-xs font-medium"
                      style={{ color: theme.palette.text.secondary }}
                    >
                      {detail.label}
                    </p>
                    <p
                      className="text-sm font-bold"
                      style={{ color: detail.color || theme.palette.text.primary }}
                    >
                      {detail.value}
                    </p>
                    <p
                      className="flex items-center justify-center text-xs"
                      style={{
                        color: detail.change.startsWith("+")
                          ? "#10b981"
                          : "#ef4444",
                      }}
                    >
                      {detail.change.startsWith("+") ? (
                        <TrendingUp className="mr-1 h-3 w-3" />
                      ) : (
                        <TrendingDown className="mr-1 h-3 w-3" />
                      )}
                      {detail.change}
                    </p>
                  </div>
                ))}
              </div>
            </Box>
          )}
        </Box>
      ))}
    </Box>
  );
}
