import { useTheme } from "@mui/material/styles";
import { CheckCircle2, Clock } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { Button } from "../../../ui/buttons/Buttons";
// Importar componentes de widgets
import DriversStatusWidget from "../components/DriversStatusWidget";
import UsersChart from "../components/NotificationsWidget";
import OrdersWidget from "../components/OrdersWidget";
import QuickActionsWidget from "../components/QuickActionsWidget";
import StatsCardsGrid from "../components/StatsCardsGrid";
import TodoListWidget from "../components/TodoListWidget";

const ResponsiveGridLayout = WidthProvider(Responsive);

// Definir tipos para los layouts
interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
}

interface Layouts {
  lg: LayoutItem[];
  md: LayoutItem[];
  sm: LayoutItem[];
  xs: LayoutItem[];
  xxs: LayoutItem[];
}

// Tipo para las referencias de widgets
type WidgetRefs = {
  [key: string]: HTMLDivElement | null;
};

// Tipo para los timeouts de click
type ClickTimeouts = {
  [key: string]: number;
};

export default function DashboardPage() {
  const theme = useTheme();
  const [isDraggable, setIsDraggable] = useState(false);
  const [currentLayouts, setCurrentLayouts] = useState<Layouts | null>(null);

  // Layout por defecto
  const defaultLayouts: Layouts = {
    lg: [
      { i: "orders", x: 0, y: 0, w: 8, h: 6, minW: 6, minH: 4 },
      { i: "notifications", x: 0, y: 6, w: 8, h: 3, minW: 6, minH: 2 },
      { i: "pie-chart", x: 8, y: 0, w: 4, h: 4, minW: 3, minH: 3 },
      { i: "todo", x: 8, y: 4, w: 4, h: 3, minW: 3, minH: 2 },
      { i: "actions", x: 8, y: 7, w: 4, h: 3, minW: 3, minH: 2 },
    ],
    md: [
      { i: "orders", x: 0, y: 0, w: 12, h: 6 },
      { i: "notifications", x: 0, y: 6, w: 12, h: 3 },
      { i: "pie-chart", x: 0, y: 9, w: 6, h: 4 },
      { i: "todo", x: 6, y: 9, w: 6, h: 3 },
      { i: "actions", x: 0, y: 12, w: 6, h: 3 },
    ],
    sm: [
      { i: "orders", x: 0, y: 0, w: 4, h: 6 },
      { i: "notifications", x: 0, y: 6, w: 4, h: 3 },
      { i: "pie-chart", x: 0, y: 9, w: 4, h: 4 },
      { i: "todo", x: 0, y: 13, w: 4, h: 3 },
      { i: "actions", x: 0, y: 16, w: 4, h: 3 },
    ],
    xs: [
      { i: "orders", x: 0, y: 0, w: 2, h: 6 },
      { i: "notifications", x: 0, y: 6, w: 2, h: 3 },
      { i: "pie-chart", x: 0, y: 9, w: 2, h: 4 },
      { i: "todo", x: 0, y: 13, w: 2, h: 3 },
      { i: "actions", x: 0, y: 16, w: 2, h: 3 },
    ],
    xxs: [
      { i: "orders", x: 0, y: 0, w: 1, h: 6 },
      { i: "notifications", x: 0, y: 6, w: 1, h: 3 },
      { i: "pie-chart", x: 0, y: 9, w: 1, h: 4 },
      { i: "todo", x: 0, y: 13, w: 1, h: 3 },
      { i: "actions", x: 0, y: 16, w: 1, h: 3 },
    ],
  };

  // Cargar layout guardado al inicializar
  useEffect(() => {
    const savedLayouts = localStorage.getItem("dashboardLayout");
    if (savedLayouts) {
      try {
        const parsedLayouts = JSON.parse(savedLayouts) as Layouts;
        setCurrentLayouts(parsedLayouts);
      } catch (error) {
        console.error("Error loading saved layout:", error);
        setCurrentLayouts(defaultLayouts);
      }
    } else {
      setCurrentLayouts(defaultLayouts);
    }
  }, []);

  // Referencias para manejar el doble click
  const widgetRefs = useRef<WidgetRefs>({});
  const clickTimeouts = useRef<ClickTimeouts>({});

  const handleWidgetDoubleClick = useCallback(
    (key: string) => {
      setIsDraggable((prev) => !prev);

      // Feedback visual temporal
      const widget = widgetRefs.current[key];
      if (widget) {
        widget.style.transform = isDraggable ? "scale(1)" : "scale(0.98)";
        widget.style.boxShadow = isDraggable
          ? "none"
          : "0 4px 12px rgba(0, 0, 0, 0.15)";

        setTimeout(() => {
          if (widget) {
            widget.style.transform = "scale(1)";
            widget.style.boxShadow = "none";
          }
        }, 300);
      }
    },
    [isDraggable]
  );

  const handleWidgetClick = useCallback(
    (key: string, event: React.MouseEvent) => {
      const now = Date.now();
      const lastClick = clickTimeouts.current[key] || 0;

      if (now - lastClick < 300) {
        handleWidgetDoubleClick(key);
        event.stopPropagation();
      }

      clickTimeouts.current[key] = now;
    },
    [handleWidgetDoubleClick]
  );

  // Función para toggle del modo mover
  const toggleDragMode = () => {
    setIsDraggable((prev) => !prev);
  };

  // Función para guardar el layout
  const onLayoutChange = (_currentLayout: any, allLayouts: Layouts) => {
    try {
      localStorage.setItem("dashboardLayout", JSON.stringify(allLayouts));
      setCurrentLayouts(allLayouts);
    } catch (error) {
      console.error("Error saving layout:", error);
    }
  };

  // Función para resetear el layout
  const resetLayout = () => {
    localStorage.removeItem("dashboardLayout");
    setCurrentLayouts(defaultLayouts);
    setIsDraggable(false);
  };

  // Función helper para las referencias
  const setWidgetRef = (key: string) => (el: HTMLDivElement | null) => {
    widgetRefs.current[key] = el;
  };

  // Si aún no se cargó el layout, mostrar loading
  if (!currentLayouts) {
    return (
      <div
        className="p-4 md:p-6 flex items-center justify-center min-h-screen"
        style={{ backgroundColor: theme.palette.background.default }}
      >
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p style={{ color: theme.palette.text.primary }}>
            Cargando dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="p-4 md:p-6"
      style={{ backgroundColor: theme.palette.background.default }}
    >
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <h2
          style={{ color: theme.palette.text.primary }}
          className="text-xl font-semibold md:text-2xl"
        >
          Resumen del Dashboard
        </h2>
        <div className="flex items-center gap-3">
          <Button
            variant={isDraggable ? "default" : "outline"}
            size="sm"
            onClick={toggleDragMode}
            style={{
              backgroundColor: isDraggable
                ? theme.palette.primary.main
                : "transparent",
              color: isDraggable
                ? theme.palette.primary.contrastText
                : theme.palette.primary.main,
              borderColor: theme.palette.primary.main,
            }}
          >
            {isDraggable ? (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Desactivar Movimiento
              </>
            ) : (
              <>
                <MoveIcon className="w-4 h-4 mr-2" />
                Activar Movimiento
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={resetLayout}
            style={{
              borderColor: theme.palette.error.main,
              color: theme.palette.error.main,
            }}
          >
            <Clock className="w-4 h-4 mr-2" />
            Resetear Layout
          </Button>
        </div>
      </div>

      {/* Stats Cards FIJAS - NO se mueven ni redimensionan */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4 mb-6">
        <StatsCardsGrid />
      </div>

      {/* Grid Layout Arrastrable y Redimensionable SOLO para widgets */}
      <ResponsiveGridLayout
        className="layout"
        layouts={currentLayouts}
        breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
        cols={{ lg: 12, md: 12, sm: 4, xs: 2, xxs: 1 }}
        rowHeight={100}
        onLayoutChange={onLayoutChange}
        isDraggable={isDraggable}
        isResizable={isDraggable}
        margin={[16, 16]}
        containerPadding={[0, 0]}
        compactType="vertical"
      >
        {/* Orders Table */}
        <div
          key="orders"
          className="dashboard-widget cursor-pointer transition-all duration-200"
          ref={setWidgetRef("orders")}
          onClick={(e) => handleWidgetClick("orders", e)}
        >
          <OrdersWidget />
        </div>

        {/* Notifications */}
        <div
          key="notifications"
          className="dashboard-widget cursor-pointer transition-all duration-200"
          ref={setWidgetRef("notifications")}
          onClick={(e) => handleWidgetClick("notifications", e)}
        >
          <UsersChart />
        </div>

        {/* Pie Chart */}
        <div
          key="pie-chart"
          className="dashboard-widget cursor-pointer transition-all duration-200"
          ref={setWidgetRef("pie-chart")}
          onClick={(e) => handleWidgetClick("pie-chart", e)}
        >
          <DriversStatusWidget />
        </div>

        {/* Todo List */}
        <div
          key="todo"
          className="dashboard-widget cursor-pointer transition-all duration-200"
          ref={setWidgetRef("todo")}
          onClick={(e) => handleWidgetClick("todo", e)}
        >
          <TodoListWidget />
        </div>

        {/* Quick Actions */}
        <div
          key="actions"
          className="dashboard-widget cursor-pointer transition-all duration-200"
          ref={setWidgetRef("actions")}
          onClick={(e) => handleWidgetClick("actions", e)}
        >
          <QuickActionsWidget />
        </div>
      </ResponsiveGridLayout>

      <div className="mt-4 text-center">
        <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
          💡 <strong>Doble click</strong> en cualquier widget o usa el botón
          "Activar Movimiento" para reorganizar el dashboard
        </p>
      </div>
    </div>
  );
}

// Componente Move icon para el botón
const MoveIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M7 11l5-5m0 0l5 5m-5-5v12"
    />
  </svg>
);
