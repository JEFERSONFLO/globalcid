// GLOBALCID_PROFILE_FIELDS_V8 - Configuracion compartida de datos editables.
import type { UserMeResponse } from "@/features/user/types/user.dto";

export type EditableProfileField = "first_name" | "last_name" | "dni" | "email" | "phone";

export const PROFILE_FIELDS: Record<EditableProfileField, {
  title: string;
  label: string;
  placeholder: string;
  description: string;
  icon: "person-outline" | "document-text-outline" | "mail-outline" | "call-outline";
  keyboardType: "default" | "number-pad" | "email-address" | "phone-pad";
  maxLength: number;
  autoCapitalize: "none" | "words";
  autoComplete?: "given-name" | "family-name" | "email" | "tel" | "off";
}> = {
  first_name: { title: "Editar nombre", label: "Nombre", placeholder: "Ingresa tu nombre", description: "Así aparecerá tu nombre en GLOBALCID.", icon: "person-outline", keyboardType: "default", maxLength: 60, autoCapitalize: "words", autoComplete: "given-name" },
  last_name: { title: "Editar apellido", label: "Apellido", placeholder: "Ingresa tu apellido", description: "Utiliza tu apellido real.", icon: "person-outline", keyboardType: "default", maxLength: 60, autoCapitalize: "words", autoComplete: "family-name" },
  dni: { title: "Editar DNI", label: "DNI", placeholder: "8 dígitos", description: "Ingresa los 8 dígitos de tu documento de identidad.", icon: "document-text-outline", keyboardType: "number-pad", maxLength: 8, autoCapitalize: "none", autoComplete: "off" },
  email: { title: "Editar correo", label: "Correo electrónico", placeholder: "ejemplo@correo.com", description: "Usaremos este correo para comunicarnos contigo.", icon: "mail-outline", keyboardType: "email-address", maxLength: 254, autoCapitalize: "none", autoComplete: "email" },
  phone: { title: "Editar teléfono", label: "Teléfono", placeholder: "+51 999 999 999", description: "Incluye el código de país si corresponde.", icon: "call-outline", keyboardType: "phone-pad", maxLength: 18, autoCapitalize: "none", autoComplete: "tel" },
};

export const PERSONAL_FIELDS: EditableProfileField[] = ["first_name", "last_name", "dni"];
export const CONTACT_FIELDS: EditableProfileField[] = ["email", "phone"];

export function isEditableProfileField(field: string): field is EditableProfileField {
  return Object.prototype.hasOwnProperty.call(PROFILE_FIELDS, field);
}

export function getProfileFieldValue(user: UserMeResponse | null, field: EditableProfileField): string {
  if (!user) return "";
  if (field === "email") return user.account?.email ?? "";
  if (field === "phone") return user.account?.phone ?? "";
  return user[field] ?? "";
}

export function getProfileFieldPreview(user: UserMeResponse | null, field: EditableProfileField): string {
  const value = getProfileFieldValue(user, field).trim();
  if (!value) return "Sin registrar";
  if (field === "dni" && value.length > 4) return "••••" + value.slice(-4);
  return value;
}

export function normalizeProfileField(field: EditableProfileField, value: string): string {
  const trimmed = value.trim();
  return field === "email" ? trimmed.toLowerCase() : trimmed;
}

export function validateProfileField(field: EditableProfileField, value: string): string | null {
  if (!value) return "Este campo no puede quedar vacío.";
  if (field === "first_name" || field === "last_name") {
    if (value.length < 2) return "Escribe al menos 2 caracteres.";
    if (value.length > 60) return "Utiliza como máximo 60 caracteres.";
  }
  if (field === "dni" && !/^\d{8}$/.test(value)) return "El DNI debe tener exactamente 8 dígitos.";
  if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Ingresa un correo electrónico válido.";
  if (field === "phone") {
    const digits = value.replace(/\D/g, "");
    if (!/^\+?[\d\s()-]+$/.test(value) || digits.length < 9 || digits.length > 15) {
      return "Ingresa un teléfono válido (9 a 15 dígitos).";
    }
  }
  return null;
}
