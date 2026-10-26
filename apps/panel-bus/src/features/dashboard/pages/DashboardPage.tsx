import { useTheme } from "@mui/material/styles";
import {
  Bell,
  BookOpen,
  FileText,
  UserPlus
} from "lucide-react";
import { Button } from "../../../ui/buttons/Buttons";

export default function DashboardPage() {
  const theme = useTheme();

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2
          style={{ color: theme.palette.text.primary }}
          className="text-xl font-semibold md:text-2xl"
        >
          Resumen del Dashboard
        </h2>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Recent Orders */}
        <div
          className="rounded-lg border p-5 shadow-sm lg:col-span-2  h-1/2"
          style={{
            backgroundColor: theme.palette.background.paper,
            borderColor: theme.palette.divider,
          }}
        >
          <div className="mb-4 flex items-center justify-between">
            <h3
              className="text-base font-semibold"
              style={{ color: theme.palette.text.primary }}
            >
              Órdenes Recientes
            </h3>
            <Button variant="ghost" size="sm">
              Ver todas
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead
                style={{
                  color: theme.palette.text.secondary,
                  borderBottom: `1px solid ${theme.palette.divider}`,
                }}
              >
                <tr>
                  <th className="pb-2 text-left">ID Orden</th>
                  <th className="pb-2 text-left">Cliente</th>
                  <th className="pb-2 text-right">Monto</th>
                  <th className="pb-2 text-center">Estado</th>
                </tr>
              </thead>

            </table>
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-5">
          {/* Pie Chart */}
          <div
            className="rounded-lg border p-5 shadow-sm"
            style={{
              backgroundColor: theme.palette.background.paper,
              borderColor: theme.palette.divider,
            }}
          >
            <h3
              className="mb-3 text-base font-semibold"
              style={{ color: theme.palette.text.primary }}
            >
              Estado de Conductores
            </h3>
            <div className="h-52">

            </div>
          </div>

          {/* Notifications */}
          <div
            className="rounded-lg border p-5 shadow-sm"
            style={{
              backgroundColor: theme.palette.background.paper,
              borderColor: theme.palette.divider,
            }}
          >
            <h3
              className="mb-3 flex items-center gap-2 text-base font-semibold"
              style={{ color: theme.palette.text.primary }}
            >
              <Bell className="h-4 w-4 text-blue-500" />
              Notificaciones
            </h3>
            <ul
              className="space-y-3 text-sm"
              style={{ color: theme.palette.text.primary }}
            >

            </ul>
          </div>

          {/* To-do List */}
          <div
            className="rounded-lg border p-5 shadow-sm"
            style={{
              backgroundColor: theme.palette.background.paper,
              borderColor: theme.palette.divider,
            }}
          >
            <h3
              className="mb-3 text-base font-semibold"
              style={{ color: theme.palette.text.primary }}
            >
              Lista de Tareas
            </h3>
            <ul className="space-y-2 text-sm">

            </ul>
          </div>
          {/* Quick Actions */}
          <div
            className="rounded-lg border p-5 shadow-sm"
            style={{
              backgroundColor: theme.palette.background.paper,
              borderColor: theme.palette.divider,
            }}
          >
            <h3
              className="mb-3 text-base font-semibold"
              style={{ color: theme.palette.text.primary }}
            >
              Acciones Rápidas
            </h3>
            <div className="space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
              >
                <FileText className="mr-2 h-4 w-4" />
                Generar Reporte
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
              >
                <UserPlus className="mr-2 h-4 w-4" />
                Invitar Usuario
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
              >
                <BookOpen className="mr-2 h-4 w-4" />
                Ver Documentación
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
