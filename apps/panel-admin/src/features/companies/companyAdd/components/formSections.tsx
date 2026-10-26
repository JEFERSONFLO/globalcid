import {
  Building2,
  CreditCard,
  IdCard,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import type { FormSections } from "../types/types";

export const formSections: FormSections = [
  {
    title: "Datos de la Empresa",
    icon: <Building2 size={18} />,
    fields: [
      {
        name: "company_name",
        label: "Nombre de la Empresa",
        type: "text",
        icon: <Building2 size={18} />,
      },
      {
        name: "ruc_nit",
        label: "RUC / NIT",
        type: "text",
        icon: <IdCard size={18} />,
      },
      {
        name: "company_email",
        label: "Correo de la Empresa",
        type: "email",
        icon: <Mail size={18} />,
      },
      {
        name: "phone",
        label: "Teléfono",
        type: "text",
        icon: <Phone size={18} />,
      },
      {
        name: "address",
        label: "Dirección",
        type: "text",
        icon: <MapPin size={18} />,
      },
      {
        name: "contact_person",
        label: "Persona de Contacto",
        type: "text",
        icon: <User size={18} />,
      },
    ],
  },
  {
    title: "Datos del Administrador",
    icon: <User size={18} />,
    fields: [
      {
        name: "user_name",
        label: "Nombre del Administrador",
        type: "text",
        icon: <User size={18} />,
      },
      {
        name: "user_email",
        label: "Correo del Administrador",
        type: "email",
        icon: <Mail size={18} />,
      },
      {
        name: "user_phone",
        label: "Teléfono del Administrador",
        type: "text",
        icon: <Phone size={18} />,
      },
      {
        name: "payer_email",
        label: "Correo del Pagador",
        type: "email",
        icon: <CreditCard size={18} />,
      },
    ],
  },
];
