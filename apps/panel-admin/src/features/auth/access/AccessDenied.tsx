import { Alert, Button, Stack } from "@mui/material";

interface AccessDeniedProps {
  unavailable?: boolean;
  onRetry?: () => void;
}

export function AccessDenied({ unavailable, onRetry }: AccessDeniedProps) {
  return (
    <Stack spacing={2} sx={{ maxWidth: 520, mx: "auto", mt: 6 }}>
      <Alert severity={unavailable ? "warning" : "error"}>
        {unavailable
          ? "No se pudo verificar tus permisos. Tu sesión no se cerró."
          : "No tienes el permiso necesario para acceder a esta sección."}
      </Alert>
      {unavailable && onRetry && (
        <Button variant="outlined" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </Stack>
  );
}
