import { Person } from "@mui/icons-material";
import BusinessIcon from "@mui/icons-material/Business";
import {
  Bell,
  Building2,
  CreditCard,
  LayoutDashboard,
  Repeat,
  RollerCoaster,
  Route,
  Settings,
  ShieldCheck,
  Star,
  UserCog,
  Users,
} from "lucide-react";
import type { JSX } from "react/jsx-runtime";
import UserProfilePage from "../features/Perfil/page/PerfilPage";
import CompanyAddpage from "../features/companies/companyAdd/page/CompanyAdd.page";
import CompanyPage from "../features/companies/companyList/page/Company.page";
import CompanyPagemy from "../features/company/page/CompanyPagemy";
import Busessubscription from "../features/config/Busessubscription/Pages/Busessubscription";
import MercadoPagoDriverConfig from "../features/config/MercadoPagoConect/Pages/MercadoPagoDriverConfig";
import MercadoPagoConfigOneTime from "../features/config/MercadoPagoPayment/pages/MercadoPagoSinglePaymentConfig";
import MercadoPagoConfig from "../features/config/MercadoPagoSubscripciones/pages/MercadoPagoSubscriptionConfig";
import PaymentDriverPage from "../features/config/PaymentDriver/pages/PaymentDriverPage";
import PackagesAndSubscriptions from "../features/config/PlanesPage/Pages/PlansAndSubscriptions";
import ReceivedPaymentsPage from "../features/config/ReceivedPaymentsPage/screen/ReceivedPaymentsPage";
import RoutesManagement from "../features/config/RoutesPage/Pages/RoutesManagement";
import BusRentalSystem from "../features/config/ServicesPage/Pages/BusRentalSystem";
import CompanyRoles from "../features/roles/pages/CompanyRolesPage";
import RolesPage from "../features/roles/pages/RolesPage";

import ApkUpdate from "../features/config/update/page/Apk.update";
import DashboardPage from "../features/dashboard/pages/DashboardPage";
import AdminPage from "../features/users/admin/pages/AdminPage";
import UsersPage from "../features/users/all-users/pages/UserPage";
import AddAdmin from "../features/users/add-admin/AddAdmin";
import DriverVerificationPanel from "../features/drivers/valid-driver/pages/DriverVerificationPanel";
import RatingsPage from "../features/ratings/page/RatingsPage";
import NotificationsView from "../features/Notification/pages/NotificationCenter";
import StaffSessionsPage from "../features/staff-security/pages/StaffSessionsPage";
import StaffAuditPage from "../features/staff-security/pages/StaffAuditPage";
export interface RouteItem {
  id: string;
  path: string;
  label: string;
  icon: React.ReactNode;
  element?: JSX.Element;
  children?: RouteItem[];
  requiredPermissions?: string[];
}
export const Placeholder = ({ label }: { label: string }) => (
  <div className="p-6 text-xl">{label}</div>
);

export const appRoutes: RouteItem[] = [
  {
    id: "tablero",
    path: "/dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard size={18} />,
    element: <DashboardPage />,
    requiredPermissions: ["view_dashboard"],
  },
  {
    id: "usuarios",
    path: "/users",
    label: "Usuarios",
    icon: <Users size={18} />,
    requiredPermissions: ["view_users", "view_admin", "add_admin"],
    children: [
      {
        id: "lista_usuarios",
        path: "/users",
        label: "Lista de Usuarios",
        icon: <Users size={18} />,
        element: <UsersPage />,
        requiredPermissions: ["view_users"],
      },
      {
        id: "lista_administradores",
        path: "/users/add-admins",
        label: "Lista Admin",
        icon: <UserCog size={18} />,
        element: <AdminPage />,
        requiredPermissions: ["view_admin"],
      },
      {
        id: "agregar_administrador",
        path: "/users/add-admin",
        label: "Agregar Admin",
        icon: <UserCog size={18} />,
        element: <AddAdmin />,
        requiredPermissions: ["add_admin"],
      },
    ],
  },
  {
    id: "empresas",
    path: "/companies",
    label: "Empresas",
    icon: <Building2 size={18} />,
    requiredPermissions: ["view_companies", "create_companies"],
    children: [
      {
        id: "lista_empresas",
        path: "/companies",
        label: "Lista de Empresas",
        icon: <Building2 size={18} />,
        element: <CompanyPage />,
        requiredPermissions: ["view_companies"],
      },
      {
        id: "agregar_empresa",
        path: "/companies/add-company",
        label: "Registrar Empresa",
        icon: <Building2 size={18} />,
        element: <CompanyAddpage />,
        requiredPermissions: ["create_companies"],
      },
    ],
  },
  {
    id: "conductores",
    path: "/drivers",
    label: "Conductores",
    icon: <ShieldCheck size={18} />,
    element: <DriverVerificationPanel />,
    requiredPermissions: ["view_drivers"],
  },
  {
    id: "calificaciones",
    path: "/ratings",
    label: "Calificaciones",
    icon: <Star size={18} />,
    element: <RatingsPage />,
    requiredPermissions: ["view_ratings"],
  },
  {
    id: "notificaciones",
    path: "/notifications",
    label: "Notificaciones",
    icon: <Bell size={18} />,
    element: <NotificationsView />,
    requiredPermissions: ["view_notifications"],
  },
  {
    id: "empresa",
    path: "/empresa",
    label: "Empresa",
    icon: <BusinessIcon sx={{ width: 18 }} />,
    element: <CompanyPagemy />,
    requiredPermissions: ["view_companies"],
  },
  {
    id: "perfil",
    path: "/perfil",
    label: "Perfil de usuario",
    icon: <Person sx={{ width: 18 }} />,
    element: <UserProfilePage />,
  },
  {
    id: "settings",
    path: "/settings",
    label: "Configuración",
    icon: <Settings size={18} />,
    children: [
      {
        id: "Servicios",
        path: "/settings/Servicios",
        label: "Servicios",
        icon: <Building2 size={18} />,
        element: <BusRentalSystem />,
        requiredPermissions: ["view_settings"],
      },
      {
        id: "rutas",
        path: "/settings/rutas",
        label: "Rutas",
        icon: <Route size={18} />,
        element: <RoutesManagement />,
        requiredPermissions: ["view_routes"],
      },
      {
        id: "planes y subscripciones",
        path: "/settings/planes/subscripciones",
        label: "Planes",
        icon: <Star size={18} />,
        element: <PackagesAndSubscriptions />,
        requiredPermissions: ["view_subscriptions"],
      },
      {
        id: "Subscripciones",
        path: "/settings/mercadopago/subscripciones",
        label: "Subscripciones",
        icon: <Repeat size={18} />,
        element: <MercadoPagoConfig />,
        requiredPermissions: ["view_settings"],
      },
      {
        id: "busessubscription",
        path: "/settings/busessubscription",
        label: "Busessubscription",
        icon: <Repeat size={18} />,
        element: <Busessubscription />,
        requiredPermissions: ["view_subscriptions"],
      },
      {
        id: "Creditos",
        path: "/settings/mercadopago/creditos",
        label: "Creditos",
        icon: <CreditCard size={18} />,
        element: <MercadoPagoConfigOneTime />,
        requiredPermissions: ["view_settings"],
      },
      {
        id: "cuenta conductor",
        path: "/settings/cuenta/conductor",
        label: "Cuenta conductor",
        icon: <UserCog size={18} />,
        element: <MercadoPagoDriverConfig />,
        requiredPermissions: ["view_settings"],
      },
      {
        id: "pagar conductor",
        path: "/settings/pagar/conductor",
        label: "pagar conductor",
        icon: <CreditCard size={18} />,
        element: <PaymentDriverPage />,
        requiredPermissions: ["pay_drivers"],
      },
      {
        id: "pagos recibidos",
        path: "/settings/pagos/recibidos",
        label: "Pagos recibidos",
        icon: <CreditCard size={18} />,
        element: <ReceivedPaymentsPage />,
        requiredPermissions: ["view_payments"],
      },
      {
        id: "roles_staff",
        path: "/settings/staff-roles",
        label: "Roles y permisos",
        icon: <ShieldCheck size={18} />,
        element: <RolesPage />,
        requiredPermissions: ["view_roles"],
      },
      {
        id: "staff_sessions",
        path: "/settings/staff-sessions",
        label: "Sesiones Staff",
        icon: <ShieldCheck size={18} />,
        element: <StaffSessionsPage />,
        requiredPermissions: ["view_staff_sessions"],
      },
      {
        id: "staff_audit",
        path: "/settings/staff-audit",
        label: "Auditoría Staff",
        icon: <ShieldCheck size={18} />,
        element: <StaffAuditPage />,
        requiredPermissions: ["view_staff_audit"],
      },
      {
        id: "Configuración de roles para empresas",
        path: "/settings/roles/empresa",
        label: "Roles de empresa",
        icon: <RollerCoaster />,
        element: <CompanyRoles />,
        requiredPermissions: ["view_permissions"],
      }, {
        id: "Configuración de roles para empresasS",
        path: "/settings/update/apk",
        label: "Roles de empresa",
        icon: <RollerCoaster />,
        element: <ApkUpdate />,
        requiredPermissions: ["manage_app_updates"],
      }
    ],
  },
];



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
): RouteItem[] => {
  return routes
    .filter((route) =>
      hasPermission(route.requiredPermissions, userPermissions),
    )
    .map((route) => {
      if (route.children) {
        const filteredChildren = route.children.filter((child) =>
          hasPermission(child.requiredPermissions, userPermissions),
        );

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
