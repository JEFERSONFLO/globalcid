/* import {
    DirectionsBus as BusIcon,
    CreditCard,
    Layers as LayersIcon,
    Map as MapIcon,
    Payment,
    Subscriptions
} from "@mui/icons-material";
import BusRentalSystem from "../ServicesPage/Pages/BusRentalSystem";
import PlansAndSubscriptions from "../PlanesPage/Pages/PlansAndSubscriptions";
import RoutesManagement from "../RoutesPage/Pages/RoutesManagement";
import type { ConfigGroup } from "../types/config.type";

import MercadoPagoConfigOneTime from "./MercadoPagoSinglePaymentConfig/pages/MercadoPagoSinglePaymentConfig";
import MercadoPagoSubscriptionConfig from "./MercadoPagoSubscriptionConfig/pages/MercadoPagoSubscriptionConfig";
export const configGroups: ConfigGroup[] = [
    {
        header: "Sistema",
        icon: <LayersIcon />,
        items: [
            {
                key: "plans",
                title: "Planes y Suscripciones",
                description: "Gestiona precios, límites de uso y suscripciones.",
                detail: "3 planes activos",
                status: "active",
                icon: <LayersIcon fontSize="large" />,
                component: PlansAndSubscriptions,
            },
            {
                key: "routes",
                title: "Rutas",
                description: "Parámetros de cálculo y restricciones.",
                detail: "Distancia máx. 100km",
                status: "warning",
                icon: <MapIcon fontSize="large" />,
                component: RoutesManagement,
            },
            {
                key: "bus-rental",
                title: "Servicios Corporativos",
                description: "Sistema de alquiler de buses para empresas.",
                detail: "15 buses disponibles",
                status: "active",
                icon: <BusIcon fontSize="large" />,
                component: BusRentalSystem,
            },
        ],
    },
    {
        header: "Pasarela de Pago",
        icon: <Payment />,
        items: [
            {
                key: "mp-subscriptions",
                title: "Mercado Pago – Suscripciones",
                description: "Configuración para pagos recurrentes.",
                detail: "Pasarela activa",
                status: "active",
                icon: <Subscriptions fontSize="small" />,
                component: MercadoPagoSubscriptionConfig,
            },
            {
                key: "mp-single-payments",
                title: "Mercado Pago – Pagos Únicos",
                description: "Configuración para cobros normales.",
                detail: "Pasarela activa",
                status: "active",
                icon: <CreditCard fontSize="large" />,
                component: MercadoPagoConfigOneTime,
            },
        ],
    },

];



/*  {
     key: "company",
     title: "Empresa",
     description: "Datos de contacto y credenciales.",
     detail: "Mi Empresa S.A.",
     status: "active",
     icon: <BusinessIcon fontSize="large" />,
     component: CompanyManagement,
 }, */
/*     {
         header: "Usuarios y Seguridad",
         icon: <SecurityIcon />,
         items: [
             {
                 key: "users",
                 title: "Usuarios",
                 description: "Gestión de roles y permisos.",
                 detail: "25 usuarios activos",
                 status: "active",
                 icon: <PeopleIcon fontSize="large" />,
             },
             {
                 key: "notifications",
                 title: "Notificaciones",
                 description: "Alertas por correo y en app.",
                 detail: "5 reglas configuradas",
                 status: "active",
                 icon: <NotificationsIcon fontSize="large" />,
             },
             {
                 key: "security",
                 title: "Seguridad",
                 description: "Políticas de acceso y autenticación.",
                 detail: "2FA habilitado",
                 status: "active",
                 icon: <SecurityIcon fontSize="large" />,
             },
         ],
     }, */
/*     {
        header: "Personalización e Integraciones",
        icon: <IntegrationIcon />,
        items: [
            {
                key: "appearance",
                title: "Personalización",
                description: "Colores, logos y temas visuales.",
                detail: "Tema oscuro activo",
                status: "active",
                icon: <ColorLensIcon fontSize="large" />,
            },
            {
                key: "integrations",
                title: "Integraciones",
                description: "Conexión con servicios externos.",
                detail: "4 integraciones activas",
                status: "active",
                icon: <IntegrationIcon fontSize="large" />,
            },
            {
                key: "reports",
                title: "Reportes",
                description: "Definición de métricas y paneles.",
                detail: "6 reportes disponibles",
                status: "active",
                icon: <BarChartIcon fontSize="large" />,
            },
        ],
    },
    {
        header: "Avanzado",
        icon: <ApiIcon />,
        items: [
            {
                key: "api",
                title: "API",
                description: "Credenciales y accesos para desarrolladores.",
                detail: "API Key habilitada",
                status: "active",
                icon: <ApiIcon fontSize="large" />,
            },
            {
                key: "backups",
                title: "Respaldos",
                description: "Gestión de copias de seguridad.",
                detail: "Último: hace 2 días",
                status: "warning",
                icon: <CloudIcon fontSize="large" />,
            },
        ],
    }, */ 