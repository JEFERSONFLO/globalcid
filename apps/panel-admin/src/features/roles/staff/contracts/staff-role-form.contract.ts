export interface StaffRoleFormValues {
  name: string;
  description: string;
}

export type TransferStep = "request" | "otp";

export function validateStaffRoleForm(values: StaffRoleFormValues) {
  const errors: Partial<Record<keyof StaffRoleFormValues, string>> = {};
  const name = values.name.trim();
  if (!name) {
    errors.name = "El nombre del rol es obligatorio.";
  } else if (name.length < 2) {
    errors.name = "El nombre debe tener al menos 2 caracteres.";
  } else if (name.length > 60) {
    errors.name = "El nombre no puede superar 60 caracteres.";
  }
  if (values.description.trim().length > 240) {
    errors.description = "La descripción no puede superar 240 caracteres.";
  }
  return errors;
}

export function getTransferStepVisibility(step: TransferStep) {
  const otp = step === "otp";
  return {
    showTarget: !otp,
    showFallbackRole: !otp,
    showPassword: !otp,
    showEmail: false,
    showOtp: otp,
  };
}

export function togglePermission(selected: readonly string[], id: string) {
  return selected.includes(id)
    ? selected.filter((permissionId) => permissionId !== id)
    : [...selected, id];
}

export function toggleModulePermissions(
  selected: readonly string[],
  modulePermissionIds: readonly string[],
  checked: boolean,
) {
  const moduleIds = new Set(modulePermissionIds);
  if (!checked) {
    return selected.filter((id) => !moduleIds.has(id));
  }
  return [...new Set([...selected, ...modulePermissionIds])];
}

export function countPermissionChanges(
  initial: readonly string[],
  selected: readonly string[],
) {
  const initialSet = new Set(initial);
  const selectedSet = new Set(selected);
  const added = selected.filter((id) => !initialSet.has(id)).length;
  const removed = initial.filter((id) => !selectedSet.has(id)).length;
  return { added, removed, total: added + removed };
}
