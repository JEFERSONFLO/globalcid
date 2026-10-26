import {
  Bell,
  Bus,
  CalendarArrowUp,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Lock,
  MapPin,
  Settings,
  Star,
  Tickets,
  User,
  UserCog,
  Users,
  Wallet
} from "lucide-react";

import type { JSX } from "react/jsx-runtime";

import AddAdmin from "../features/users/add-admin/AddAdmin";

import DashboardPage from "../features/dashboard/pages/DashboardPage";
import AdminPage from "../features/users/admin/pages/AdminPage";

import { Business, Person } from "@mui/icons-material";
import BusAvailable from "../features/Buses/AddBuses/screen/BusAvailable";
import BusesPage from "../features/Buses/pages/BusesPage";
import CajasPage from "../features/Caja/page/Caja.page";
import ConnectMercadoPagoPage from "../features/ConnectMercadoPagoPage/page/ConnectMercadoPagoPage";
import LayoutPage from "../features/Layouts/LayoutPage";
import NotificationsView from "../features/Notification/pages/NotificationCenter";
import NubefactPage from "../features/NubefactPage/pages/NubefactPage";
import TerminalesPage from "../features/Terminales/Terminales.page";
import CompanyPage from "../features/company/pages/CompanyPage";
import FacturadorPage from "../features/facturador/pages/Facturador.page";
import MercadoPagoPage from "../features/mercadoPago/pages/MercadoPagoPage";
import UserProfilePage from "../features/profile/pages/UserProfilePage";
import ReportsPage from "../features/reports/pages/ReportsPage";
import ReservationPage from "../features/reservation/reservations/pages/ReservationPage";
import CajaPage from "../features/tickets/caja/pages/CajaPage";
import ClientPage from "../features/tickets/clients/pages/ClientPage";
import ParcelsOrders from "../features/tickets/parcelsorders/pages/Parcels.page";
import UserAssignmentsPage from "../features/users/cashiers/pages/cashiers.page";
import DriversPage from "../features/users/drivers/pages/Drivers.page";
import RolesPage from "../features/users/rol/pages/roles.page";
import { useMe } from "../hooks/useUsersMe";
import { getUserTypeFromCookie } from "../utils/cookies";
const Placeholder = ({ label }: { label: string }) => (
  <div className="p-6 text-xl">{label}</div>
);

export interface RouteItem {
  id: string;
  key: string;
  path: string;
  label: string;
  icon: React.ReactNode;
  element?: JSX.Element;
  children?: RouteItem[];
  requiredPermissions?: string[];
  requiredRole?: "ADMIN";
}

export const useAppRoutes = (): RouteItem[] => {

  const userType = getUserTypeFromCookie();
  const { data, /* isLoading */ } = useMe();
  // Placeholder temporal
  return [
    {
      id: "dashboard",
      key: "dashboard",
      path: "/dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard size={18} />,
      element: <DashboardPage />,
      requiredPermissions: ["view_dashboard"],
    },

    {
      id: "users",
      key: "users",
      path: "/users",
      label: "Usuarios",
      icon: <Users size={18} />,
      requiredPermissions: [
        "view_users_admin",
        "view_users_cashiers",
        "view_users_drivers",
      ],
      children: [
        {
          id: "add-admin-all",
          key: "add-admin-all",
          path: "/users/add-admins",
          label: "Lista de usuarios",
          icon: <UserCog size={18} />,
          element: <AdminPage />,
          requiredPermissions: ["view_users_admin"],
        },
        {
          id: "add-admin",
          key: "add-admin",
          path: "/users/add-admin",
          label: "Agregar usuario",
          icon: <UserCog size={18} />,
          element: <AddAdmin />,
          requiredPermissions: ["create_users_admin"],
        },
        {
          id: "roles",
          key: "roles",
          path: "/users/roles",
          label: "Asignar Roles",
          requiredRole: "ADMIN",
          icon: <Lock size={18} />,
          element: <RolesPage />,
        },
        ...(data?.company.type === "EMPRESA"
          ? [
            {
              id: "cashiers",
              key: "cashiers",
              path: "/users/cashiers",
              label: "Cajeros",
              icon: <Wallet size={18} />,
              element: <UserAssignmentsPage />,
              requiredPermissions: ["view_users_cashiers"],
            },
            {
              id: "drivers",
              key: "drivers",
              path: "/users/drivers",
              label: "Choferes",
              icon: <User size={18} />,
              element: <DriversPage />,
              requiredPermissions: ["view_users_drivers"],
            },
          ]
          : []),
      ],
    },

    {
      id: "terminals",
      key: "terminals",
      path: "/terminals",
      label: "Terminales",
      icon: <MapPin size={18} />,
      element: <TerminalesPage />,
      requiredPermissions: ["view_terminals"],
    },

    {
      id: "layouts",
      key: "layouts",
      path: "/layouts",
      label: "Layouts",
      icon: <MapPin size={18} />,
      element: <LayoutPage />,
      requiredPermissions: ["view_layouts"],
    },
    {
      id: "cajas",
      key: "layouts",
      path: "/caja",
      label: "Cajas",
      icon: <Wallet size={18} />,
      element: <CajasPage />,
      requiredPermissions: ["create_box"],
    },

    {
      id: "reservas",
      key: "reservas",
      path: "/reservas",
      label: "Reservas",
      icon: <ClipboardList size={18} />,
      element: <ReservationPage />,
      requiredPermissions: ["view_reservations"],
    },

    {
      id: "buses",
      key: "buses",
      path: "/buses",
      label: userType === "INDEPENDIENTE" ? "Vehículo" : "Buses",
      icon: <Bus size={18} />,
      requiredPermissions: ["view_buses"],
      children: [
        {
          id: "buses-id",
          key: "buses-id",
          path: "/buses",
          label: userType === "INDEPENDIENTE" ? "Vehículo" : "Buses",
          icon: <Bus size={18} />,
          element: <BusesPage />,
          requiredPermissions: ["view_buses"],
        },
        {
          id: "buses-disponibilidad",
          key: "buses-disponibilidad",
          path: "/buses/disponibilidad",
          label: "Agregar Reservas",
          icon: <UserCog size={18} />,
          element: <BusAvailable />,
          requiredPermissions: ["manage_bus_availability"],
        },
      ],
    },

    {
      id: "boletero",
      key: "boletero-id",
      path: "boletero",
      label: "Boletería",
      icon: <Tickets size={18} />,
      requiredPermissions: [
        "view_ticket_dashboard",
        "view_ticket_clients",
        "view_cashbox",
        "sell_tickets",
        "view_ticket_reports",
      ],
      children: [
        /*   {
              id: "boletero-dashboard",
              key: "boletero-dashboard",
              path: "boletero/dashboard",
              label: "Dashboard",
              icon: <LayoutDashboard size={18} />,
              element: <DashboardBPage />,
              requiredPermissions: ["view_ticket_dashboard"],
            }, */
        {
          id: "boletero-clientes",
          key: "boletero-clientes",
          path: "boletero/clientes",
          label: "Clientes",
          icon: <Users size={18} />,
          element: <ClientPage />,
          requiredPermissions: ["view_ticket_clients"],
        },
        {
          id: "boletero-caja",
          key: "boletero-caja",
          path: "boletero/caja",
          label: "Caja",
          icon: <Wallet size={18} />,
          element: <CajaPage />,
          requiredPermissions: ["view_cashbox"],
        },
        {
          id: "Encomiendas",
          key: "encomiendas-ordenes",
          path: "boletero/encomiendas",
          label: "Encomiendas",
          icon: <CalendarArrowUp size={18} />,
          element: <ParcelsOrders />,
          requiredPermissions: ["view_cashbox"],
        },
        /*       {
                  id: "boletero-pasajes",
                  key: "boletero-pasajes",
                  path: "boletero/pasajes",
                  label: "Venta de Pasajes",
                  icon: <ClipboardList size={18} />,
                  element: <PassagesPage />,
                  requiredPermissions: ["sell_tickets"],
                }, */
        /*   {
              id: "boletero-reportes",
              key: "boletero-reportes",
              path: "boletero/reportes",
              label: "Reportes",
              icon: <BarChart3 size={18} />,
              element: <ReportPage />,
              requiredPermissions: ["view_ticket_reports"],
            }, */
      ],
    },

    {
      id: "ratings",
      key: "ratings",
      path: "/ratings",
      label: "Calificaciones",
      icon: <Star size={18} />,
      element: <Placeholder label="Calificaciones" />,
      requiredPermissions: ["view_ratings"],
    },

    {
      id: "notifications",
      key: "notifications",
      path: "/notifications",
      label: "Notificaciones",
      icon: <Bell size={18} />,
      element: <NotificationsView />,
      requiredPermissions: ["view_notifications"],
    },

    {
      id: "reports",
      key: "reports",
      path: "/reports",
      label: "Reportes",
      icon: <FileText size={18} />,
      element: <ReportsPage />,
      requiredPermissions: ["view_reports"],
    },

    {
      id: "empresa",
      key: "empresa",
      path: "/empresa",
      label: "Empresa",
      icon: <Business sx={{ width: 18 }} />,
      element: <CompanyPage />,
      requiredPermissions: ["view_company"],
    },

    {
      id: "perfil",
      key: "perfil",
      path: "/perfil",
      label: "Perfil de usuario",
      icon: <Person sx={{ width: 18 }} />,
      element: <UserProfilePage />,
      requiredPermissions: ["view_profile"],
    },

    {
      id: "settings",
      key: "settings",
      path: "/settings",
      label: "Configuración",
      icon: <Settings size={18} />,
      requiredPermissions: ["manage_nubefact", "manage_mercadopago"],
      children: [
        {
          id: "Facturación-interna",
          key: "facturacion-interna",
          path: "/settings/facturación/configuracion",
          label: "Facturación Interna",
          icon: <FileText size={18} />,
          element: <FacturadorPage />,
          requiredPermissions: ["manage_nubefact"],
        },
        {
          id: "facturacion-nubefact",
          key: "facturacion-nubefact",
          path: "/settings/facturacion-nubefact",
          label: "Facturación Nubefact",
          icon: <FileText size={18} />,
          element: <NubefactPage />,
          requiredPermissions: ["manage_nubefact"],
        },
        {
          id: "mercadopago",
          key: "mercadopago",
          path: "/settings/mercadopago",
          label: "MercadoPago",
          icon: <Wallet size={18} />,
          element: <MercadoPagoPage />,
          requiredPermissions: ["manage_mercadopago"],
        },
        {
          id: "mercadopago-connect",
          key: "mercadopago-connect",
          path: "/settings/mercadopago/connect",
          label: "Conectar MercadoPago",
          icon: <Wallet size={18} />,
          element: <ConnectMercadoPagoPage />,
          requiredPermissions: ["manage_mercadopago"],
        },
      ],
    },
  ];
}


// Función para verificar si el usuario tiene al menos uno de los permisos requeridos
export const hasPermission = (
  requiredPermissions: string[] | undefined,
  userPermissions: string[],
): boolean => {
  if (!requiredPermissions || requiredPermissions.length === 0) {
    return true;
  }
  return requiredPermissions.some((permission) =>
    userPermissions.includes(permission),
  );
};

// Función para filtrar rutas basándose en permisos del usuario
export const getFilteredRoutes = (
  routes: RouteItem[],
  userPermissions: string[],
  userRole?: string,
): RouteItem[] => {
  const isAvailable = (route: RouteItem) =>
    hasPermission(route.requiredPermissions, userPermissions) &&
    (!route.requiredRole || route.requiredRole === userRole);

  return routes
    .filter(isAvailable)
    .map((route) => {
      if (route.children) {
        const filteredChildren = route.children.filter(isAvailable);

        // Si el padre tiene hijos filtrados, mantenerlo
        if (filteredChildren.length > 0) {
          return { ...route, children: filteredChildren };
        }

        // Si no tiene hijos después del filtro, retornar null
        return null;
      }
      return route;
    })
    .filter((route): route is RouteItem => route !== null);
};
