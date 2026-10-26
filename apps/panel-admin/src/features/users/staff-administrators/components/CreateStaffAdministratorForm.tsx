import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  FormHelperText,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useFormik } from "formik";
import { useMemo } from "react";
import {
  buildCreateStaffAdministratorFormPayload,
  createStaffAdministratorValidationSchema,
  getCreateStaffAdministratorInitialValues,
  getSafeStaffAdministratorFormErrors,
  type CreateStaffAdministratorFormValues,
} from "../contracts/staff-administrator-form.contract";
import {
  isAssignableStaffRole,
  type StaffAdministratorRole,
} from "../contracts/staff-administrators.contract";
import {
  useCreateStaffAdministrator,
  useStaffRolePermissions,
} from "../hooks/useStaffAdministrators";

interface CreateStaffAdministratorFormProps {
  roles: StaffAdministratorRole[];
  rolesLoading: boolean;
  canCreate: boolean;
  canViewPermissions: boolean;
  onCreated: () => void;
}

export function CreateStaffAdministratorForm({
  roles,
  rolesLoading,
  canCreate,
  canViewPermissions,
  onCreated,
}: CreateStaffAdministratorFormProps) {
  const createMutation = useCreateStaffAdministrator();
  const assignableRoles = useMemo(
    () => roles.filter(isAssignableStaffRole),
    [roles],
  );

  const formik = useFormik<CreateStaffAdministratorFormValues>({
    initialValues: getCreateStaffAdministratorInitialValues(),
    validationSchema: createStaffAdministratorValidationSchema,
    onSubmit: (values, actions) => {
      actions.setStatus(undefined);
      createMutation.mutate(buildCreateStaffAdministratorFormPayload(values), {
        onSuccess: () => {
          actions.resetForm({
            values: getCreateStaffAdministratorInitialValues(),
          });
          onCreated();
        },
        onError: (error) => {
          const safeErrors = getSafeStaffAdministratorFormErrors(error);
          actions.setErrors(safeErrors.fieldErrors);
          actions.setStatus(
            safeErrors.globalError ??
              "No se pudo guardar el administrador. Inténtalo nuevamente.",
          );
        },
        onSettled: () => actions.setSubmitting(false),
      });
    },
  });
  const selectedRoleIsAssignable = assignableRoles.some(
    (role) => role.id === formik.values.staffRoleId,
  );
  const permissionPreview = useStaffRolePermissions(
    canViewPermissions && selectedRoleIsAssignable
      ? formik.values.staffRoleId
      : undefined,
  );
  const formDisabled =
    rolesLoading || createMutation.isPending || formik.isSubmitting || !canCreate;

  return (
    <Card>
      <CardContent>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h5" component="h1" gutterBottom>
              Registrar administrador Staff
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Crea la cuenta y asigna uno de los roles activos disponibles.
            </Typography>
          </Box>

          {!canCreate && (
            <Alert severity="warning">
              No tienes permiso para crear administradores.
            </Alert>
          )}
          {typeof formik.status === "string" && (
            <Alert severity="error">{formik.status}</Alert>
          )}

          <Box
            component="form"
            noValidate
            autoComplete="off"
            onSubmit={formik.handleSubmit}
          >
            <Stack spacing={2.5}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                  gap: 2,
                }}
              >
                <TextField
                  fullWidth
                  name="firstName"
                  label="Nombres"
                  value={formik.values.firstName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.firstName && Boolean(formik.errors.firstName)}
                  helperText={formik.touched.firstName && formik.errors.firstName}
                  disabled={formDisabled}
                  autoComplete="given-name"
                />
                <TextField
                  fullWidth
                  name="lastName"
                  label="Apellidos"
                  value={formik.values.lastName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.lastName && Boolean(formik.errors.lastName)}
                  helperText={formik.touched.lastName && formik.errors.lastName}
                  disabled={formDisabled}
                  autoComplete="family-name"
                />
                <TextField
                  fullWidth
                  name="email"
                  label="Correo electrónico"
                  type="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.email && Boolean(formik.errors.email)}
                  helperText={formik.touched.email && formik.errors.email}
                  disabled={formDisabled}
                  autoComplete="off"
                />
                <TextField
                  fullWidth
                  name="phone"
                  label="Teléfono (opcional)"
                  value={formik.values.phone}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.phone && Boolean(formik.errors.phone)}
                  helperText={
                    (formik.touched.phone && formik.errors.phone) ||
                    "Exactamente 9 dígitos."
                  }
                  disabled={formDisabled}
                  inputProps={{ inputMode: "numeric", maxLength: 9 }}
                  autoComplete="tel"
                />
                <TextField
                  fullWidth
                  name="password"
                  label="Contraseña"
                  type="password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.password && Boolean(formik.errors.password)}
                  helperText={
                    (formik.touched.password && formik.errors.password) ||
                    "8+ caracteres: mayúscula, minúscula, número y símbolo."
                  }
                  disabled={formDisabled}
                  autoComplete="new-password"
                />
                <TextField
                  fullWidth
                  name="confirmPassword"
                  label="Confirmar contraseña"
                  type="password"
                  value={formik.values.confirmPassword}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.confirmPassword &&
                    Boolean(formik.errors.confirmPassword)
                  }
                  helperText={
                    formik.touched.confirmPassword &&
                    formik.errors.confirmPassword
                  }
                  disabled={formDisabled}
                  autoComplete="new-password"
                />
              </Box>

              <FormControl
                fullWidth
                error={
                  formik.touched.staffRoleId &&
                  Boolean(formik.errors.staffRoleId)
                }
                disabled={formDisabled}
              >
                <InputLabel id="create-staff-role-label">Rol Staff</InputLabel>
                <Select
                  labelId="create-staff-role-label"
                  name="staffRoleId"
                  label="Rol Staff"
                  value={formik.values.staffRoleId}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  inputProps={{ "aria-label": "Rol del nuevo administrador" }}
                >
                  {assignableRoles.map((role) => (
                    <MenuItem key={role.id} value={role.id}>
                      {role.name}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  {formik.touched.staffRoleId && formik.errors.staffRoleId}
                </FormHelperText>
              </FormControl>

              {formik.values.staffRoleId && !canViewPermissions && (
                <Alert severity="info">
                  El rol se asignará al crear la cuenta. No tienes permiso para
                  consultar su vista previa de permisos.
                </Alert>
              )}
              {permissionPreview.isPending &&
                canViewPermissions &&
                selectedRoleIsAssignable && (
                  <Alert severity="info">Cargando permisos del rol…</Alert>
                )}
              {permissionPreview.isError && (
                <Alert severity="warning">
                  No se pudo cargar la vista previa de permisos del rol.
                </Alert>
              )}
              {permissionPreview.data &&
                permissionPreview.data.role.name !== "Suspendido" && (
                  <Box
                    aria-label={`Permisos del rol ${permissionPreview.data.role.name}`}
                    sx={{ border: 1, borderColor: "divider", borderRadius: 1, p: 2 }}
                  >
                    <Typography variant="subtitle1" fontWeight={600}>
                      Vista previa de permisos: {permissionPreview.data.role.name}
                    </Typography>
                    {permissionPreview.data.modules.map((module) => {
                      const assigned = module.permissions.filter(
                        (permission) => permission.assigned,
                      );
                      return (
                        <Box key={module.id} sx={{ mt: 1.5 }}>
                          <Typography variant="subtitle2">{module.name}</Typography>
                          {assigned.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">
                              Sin permisos asignados.
                            </Typography>
                          ) : (
                            <List dense disablePadding>
                              {assigned.map((permission) => (
                                <ListItem key={permission.id} disableGutters>
                                  <ListItemText
                                    primary={permission.name}
                                    secondary={permission.description}
                                  />
                                </ListItem>
                              ))}
                            </List>
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                )}

              <Box>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={formDisabled || !formik.isValid}
                  startIcon={
                    createMutation.isPending ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : undefined
                  }
                >
                  {createMutation.isPending
                    ? "Creando administrador…"
                    : "Crear administrador"}
                </Button>
              </Box>
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
