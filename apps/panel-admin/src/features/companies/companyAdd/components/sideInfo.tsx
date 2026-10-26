
import {
    Building2,
    CreditCard,
    Info,
    Lock,
    Mail
} from "lucide-react";


export const sideInfo = [
    {
        title: "Información Requerida",
        description: "Todos los campos son obligatorios para el registro completo de la empresa.",
        icon: <Info size={18} />,
        color: "primary.main"
    },
    {
        title: "Datos Empresariales",
        description: [
            "RUC/NIT debe tener 11 dígitos válidos",
            "La información será verificada para activar la cuenta",
            "Proporcione datos de contacto actualizados",
        ],
        icon: <Building2 size={18} />,
    },
    {
        title: "Suscripción",
        description: "Seleccione el plan que mejor se adapte a las necesidades de su empresa.",
        icon: <CreditCard size={18} />,
    },
    {
        title: "Credenciales de Acceso",
        description: [
            "La contraseña inicial del usuario es su mismo correo electrónico registrado.",
            "Se recomienda cambiar la contraseña desde su panel en la sección de Configuración.",
        ],
        icon: <Lock size={18} />,
        color: "warning.main",
    },
    {
        title: "Correos de Contacto",
        description: [
            "Los correos registrados deben ser reales y con acceso total.",
            "Son necesarios para la activación, recuperación de cuenta y notificaciones importantes.",
        ],
        icon: <Mail size={18} />,
        color: "info.main"
    }
];
