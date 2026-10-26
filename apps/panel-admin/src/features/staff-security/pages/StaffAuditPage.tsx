import { Alert, Box, Button, MenuItem, Stack, TextField } from "@mui/material";
import { RefreshCcw } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { HeaderSection } from "../../../ui/HeaderSection";
import DataTable, { type HeaderItems } from "../../../ui/Tables/DataTable";
import { toSafeAuditRow, type SafeStaffAuditRow } from "../contracts/staff-security.contract";
import { useStaffAuditLogs } from "../hooks/useStaffSecurity";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export default function StaffAuditPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [actorId, setActorId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [action, setAction] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const filters = useMemo(
    () => ({ page, limit, actorId, targetId, action, from, to }),
    [action, actorId, from, limit, page, targetId, to],
  );
  const audit = useStaffAuditLogs(filters);
  const rows = useMemo(() => (audit.data?.data ?? []).map(toSafeAuditRow), [audit.data?.data]);
  const columns = useMemo(
    () => [
      { label: "Actor", key: "actorEmail" },
      { label: "Objetivo", key: "targetEmail" },
      { label: "Acción", key: "actionLabel" },
      { label: "Fecha", key: "createdAt", render: (value: string) => formatDate(value) },
    ] satisfies Array<{ label: string; key: keyof SafeStaffAuditRow; render?: (value: never, row: SafeStaffAuditRow) => ReactNode }>,
    [],
  );
  return (
    <div className="space-y-6">
      <HeaderSection title="Auditoría del Staff" description="Registro de acciones sensibles del panel administrativo." />
      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <TextField label="ID del actor" value={actorId} onChange={(event) => { setActorId(event.target.value); setPage(1); }} />
        <TextField label="ID del objetivo" value={targetId} onChange={(event) => { setTargetId(event.target.value); setPage(1); }} />
        <TextField select label="Acción" value={action} onChange={(event) => { setAction(event.target.value); setPage(1); }} sx={{ minWidth: 240 }}>
          <MenuItem value="">Todas</MenuItem>
          <MenuItem value="SESSION_REVOKED">Sesión revocada</MenuItem>
          <MenuItem value="ALL_SESSIONS_REVOKED">Sesiones revocadas</MenuItem>
          <MenuItem value="STAFF_CREATED">Administrador creado</MenuItem>
          <MenuItem value="STAFF_UPDATED">Administrador actualizado</MenuItem>
          <MenuItem value="STAFF_SUSPENDED">Administrador suspendido</MenuItem>
          <MenuItem value="STAFF_REACTIVATED">Administrador reactivado</MenuItem>
          <MenuItem value="STAFF_DELETED">Administrador eliminado</MenuItem>
          <MenuItem value="STAFF_ROLE_CHANGED">Rol cambiado</MenuItem>
          <MenuItem value="STAFF_ROLE_PERMISSIONS_REPLACED">Permisos reemplazados</MenuItem>
          <MenuItem value="MASTER_TRANSFER_REQUESTED">Transferencia solicitada</MenuItem>
          <MenuItem value="MASTER_TRANSFER_CONFIRMED">Transferencia confirmada</MenuItem>
          <MenuItem value="PASSWORD_RECOVERY_REQUESTED">Recuperación solicitada</MenuItem>
          <MenuItem value="PASSWORD_RECOVERY_VALIDATED">Código validado</MenuItem>
          <MenuItem value="PASSWORD_RESET_COMPLETED">Contraseña restablecida</MenuItem>
        </TextField>
        <TextField label="Desde" type="date" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1); }} slotProps={{ inputLabel: { shrink: true } }} />
        <TextField label="Hasta" type="date" value={to} onChange={(event) => { setTo(event.target.value); setPage(1); }} slotProps={{ inputLabel: { shrink: true } }} />
      </Stack>
      {audit.isError && <Alert severity="error" action={<Button color="inherit" size="small" startIcon={<RefreshCcw size={16} />} onClick={() => void audit.refetch()}>Reintentar</Button>}>No se pudo cargar la auditoría Staff.</Alert>}
      <Box><DataTable data={rows} meta={audit.data ? { ...audit.data.meta, lastPage: Math.max(1, Math.ceil(audit.data.meta.total / audit.data.meta.limit)) } : undefined} page={page} limit={limit} onPageChange={setPage} onLimitChange={(value) => { setLimit(value); setPage(1); }} isLoading={audit.isPending} headerLabel={columns as HeaderItems[]} labelLoading="Cargando auditoría Staff..." /></Box>
    </div>
  );
}
