import * as Yup from "yup";
import {
  buildCreateStaffAdministratorPayload,
  type CreateStaffAdministratorPayload,
  type StaffRolePermissionModule,
  type StaffRolePermissionsResponse,
} from "./staff-administrators.contract.ts";

export interface CreateStaffAdministratorFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  staffRoleId: string;
}

export interface SafeStaffAdministratorFormErrors {
  fieldErrors: Partial<Record<keyof CreateStaffAdministratorFormValues, string>>;
  globalError: string | null;
}

export const STAFF_PASSWORD_PATTERN =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/;
export const STAFF_PHONE_PATTERN = /^\d{9}$/;

export const createStaffAdministratorValidationSchema = Yup.object({
  firstName: Yup.string().trim().required("Ingresa los nombres."),
  lastName: Yup.string().trim().required("Ingresa los apellidos."),
  email: Yup.string()
    .trim()
    .email("Ingresa un correo válido.")
    .required("Ingresa el correo."),
  phone: Yup.string()
    .transform((value) => (typeof value === "string" ? value.trim() : value))
    .matches(STAFF_PHONE_PATTERN, {
      message: "El teléfono debe tener exactamente 9 dígitos.",
      excludeEmptyString: true,
    }),
  password: Yup.string()
    .min(
      8,
      "Usa al menos 8 caracteres con mayúscula, minúscula, número y símbolo.",
    )
    .matches(
      STAFF_PASSWORD_PATTERN,
      "Usa al menos 8 caracteres con mayúscula, minúscula, número y símbolo.",
    )
    .required("Ingresa una contraseña."),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Las contraseñas no coinciden.")
    .required("Confirma la contraseña."),
  staffRoleId: Yup.string().trim().required("Selecciona un rol."),
});

export function getCreateStaffAdministratorInitialValues(): CreateStaffAdministratorFormValues {
  return {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    staffRoleId: "",
  };
}

export function buildCreateStaffAdministratorFormPayload(
  values: CreateStaffAdministratorFormValues,
): CreateStaffAdministratorPayload {
  return buildCreateStaffAdministratorPayload({
    firstName: values.firstName,
    lastName: values.lastName,
    email: values.email,
    phone: values.phone,
    password: values.password,
    confirmPassword: values.confirmPassword,
    staffRoleId: values.staffRoleId,
  });
}

export function isValidStaffPassword(password: string): boolean {
  return password.length >= 8 && STAFF_PASSWORD_PATTERN.test(password);
}

export function isValidOptionalStaffPhone(
  phone: string | undefined,
): boolean {
  const normalizedPhone = phone?.trim();
  return !normalizedPhone || STAFF_PHONE_PATTERN.test(normalizedPhone);
}

export function hasRequiredStaffRole(
  roleId: string | undefined,
): boolean {
  return Boolean(roleId?.trim());
}

export function getStaffRolePermissionSelection(
  modules: readonly StaffRolePermissionModule[],
): string[] {
  return modules.flatMap((module) =>
    module.permissions
      .filter((permission) => permission.assigned)
      .map((permission) => permission.id),
  );
}

export function buildStaffRolePermissionReplacement(
  permissionIds: readonly string[],
): { permissionIds: string[] } {
  return { permissionIds: [...new Set(permissionIds)] };
}

export function getStaffRolePermissionImpactText(
  response: Pick<
    StaffRolePermissionsResponse,
    "role" | "affectedActiveAccounts"
  >,
): string {
  const accountLabel =
    response.affectedActiveAccounts === 1 ? "cuenta activa" : "cuentas activas";
  return `Los permisos se aplican a todos los administradores que comparten el rol "${response.role.name}". Afectará a ${response.affectedActiveAccounts} ${accountLabel}.`;
}

export function getSafeStaffAdministratorFormErrors(
  error: unknown,
): SafeStaffAdministratorFormErrors {
  const responseMessage =
    error && typeof error === "object" && "response" in error
      ? (
          error as {
            response?: { data?: { message?: unknown } };
          }
        ).response?.data?.message
      : undefined;
  const messages = Array.isArray(responseMessage)
    ? responseMessage.filter(
        (message): message is string => typeof message === "string",
      )
    : typeof responseMessage === "string"
      ? [responseMessage]
      : [];
  const fieldErrors: SafeStaffAdministratorFormErrors["fieldErrors"] = {};

  for (const message of messages) {
    const normalized = message.trim().toLowerCase();
    if (normalized.startsWith("firstname ")) {
      fieldErrors.firstName = "Ingresa los nombres.";
    } else if (normalized.startsWith("lastname ")) {
      fieldErrors.lastName = "Ingresa los apellidos.";
    } else if (normalized.startsWith("email ")) {
      fieldErrors.email = "Ingresa un correo válido.";
    } else if (normalized.startsWith("phone ")) {
      fieldErrors.phone = "El teléfono debe tener exactamente 9 dígitos.";
    } else if (normalized.startsWith("password ")) {
      fieldErrors.password =
        "Usa al menos 8 caracteres con mayúscula, minúscula, número y símbolo.";
    } else if (
      normalized.startsWith("confirmpassword ") ||
      normalized.includes("contraseñas no coinciden")
    ) {
      fieldErrors.confirmPassword = "Las contraseñas no coinciden.";
    } else if (normalized.startsWith("staffroleid ")) {
      fieldErrors.staffRoleId = "Selecciona un rol válido.";
    }
  }

  const hasMessages = messages.length > 0;
  const hasFieldErrors = Object.keys(fieldErrors).length > 0;
  return {
    fieldErrors,
    globalError:
      hasMessages && !hasFieldErrors
        ? "No se pudo guardar el administrador. Revisa los datos e inténtalo nuevamente."
        : null,
  };
}
