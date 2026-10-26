import {
  Email,
  Lock,
  Person,
  Phone,
  Badge,
  Home
} from "@mui/icons-material";
import type { SectionConfig } from "../../../../ui/form/ReusableForm";

export const formSections: SectionConfig[] = [
  {
    title: "Información Personal",
    icon: <Person fontSize="small" />,
    fields: [
      { name: "dni", label: "DNI", type: "text", icon: <Badge fontSize="small" /> },
      { name: "first_name", label: "Nombres", type: "text", icon: <Person fontSize="small" /> },
      { name: "last_name", label: "Apellidos", type: "text", icon: <Person fontSize="small" /> },
      {
        name: "email",
        label: "Correo Electrónico",
        type: "email",
        icon: <Email fontSize="small" />,
      },
      { name: "phone", label: "Teléfono (opcional)", type: "text", icon: <Phone fontSize="small" /> },
      { name: "address", label: "Dirección (opcional)", type: "text", icon: <Home fontSize="small" /> },
      {
        name: "password",
        label: "Contraseña",
        type: "password",
        icon: <Lock fontSize="small" />,
      },
      {
        name: "confirmPassword",
        label: "Confirmar Contraseña",
        type: "password",
        icon: <Lock fontSize="small" />,
      },
      { name: "role", label: "Rol del usuario", type: "select", icon: <Badge fontSize="small" /> },
    ],
  }
];