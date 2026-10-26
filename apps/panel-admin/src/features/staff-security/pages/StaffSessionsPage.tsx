import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, Stack, TextField, Tooltip } from "@mui/material";
import { LogOut, RefreshCcw, UsersRound } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useAccess } from "../../../hooks/useAccess";
import { HeaderSection } from "../../../ui/HeaderSection";
import DataTable, { type HeaderItems } from "../../../ui/Tables/DataTable";
import {
  toSafeSessionRow,
  type SafeStaffSessionRow,
} from "../contracts/staff-security.contract";
import {
  useRevokeAllStaffSessions,
  useRevokeStaffSession,
  useStaffSessions,
} from "../hooks/useStaffSecurity";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export default function StaffSessionsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [selected, setSelected] = useState<SafeStaffSessionRow | null>(null);
  const [revokeScope, setRevokeScope] = useState<"one" | "all">("one");
  const [search, setSearch] = useState("");
  const [accountId, setAccountId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const filters = useMemo(() => ({ page, limit, search, accountId, from, to }), [accountId, from, limit, page, search, to]);
  const sessions = useStaffSessions(filters);
  const access = useAccess();
  const revokeOne = useRevokeStaffSession();
  const revokeAll = useRevokeAllStaffSessions();
  const canManage = (access.data?.permissions ?? []).some(({ key }) => key === "manage_staff_sessions");
  const rows = useMemo(
    () => (sessions.data?.data ?? []).map(toSafeSessionRow),
    [sessions.data?.data],
  );

  const columns = useMemo(
    () => [
      { label: "Staff", key: "staffName" },
      { label: "Correo", key: "email" },
      { label: "Dispositivo", key: "device" },
      { label: "IP", key: "ipAddress" },
      { label: "Creada", key: "createdAt", render: (value: string) => formatDate(value) },
      { label: "Expira", key: "expiresAt", render: (value: string) => formatDate(value) },
      { label: "Estado", key: "isActive", render: (value: boolean) => <Chip size="small" color={value ? "success" : "default"} label={value ? "Activa" : "Revocada"} /> },
      {
        label: "Acciones",
        key: "id",
        render: (_value: string, row: SafeStaffSessionRow) => canManage ? (
          <Stack direction="row" spacing={0.5}>
            <Tooltip title="Revocar esta sesión">
              <IconButton size="small" color="warning" onClick={() => { setRevokeScope("one"); setSelected(row); }} aria-label={`Revocar sesión de ${row.email}`}>
                <LogOut size={17} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Revocar todas las sesiones de esta cuenta">
              <IconButton size="small" color="warning" onClick={() => { setRevokeScope("all"); setSelected(row); }} aria-label={`Revocar todas las sesiones de ${row.email}`}>
                <UsersRound size={17} />
              </IconButton>
            </Tooltip>
          </Stack>
        ) : "—",
      },
    ] satisfies Array<{ label: string; key: keyof SafeStaffSessionRow; render?: (value: never, row: SafeStaffSessionRow) => ReactNode }> ,
    [canManage],
  );

  const pending = revokeOne.isPending || revokeAll.isPending;
  const confirmRevoke = async () => {
    if (!selected) return;
    if (revokeScope === "all") {
      await revokeAll.mutateAsync(selected.accountId);
    } else {
      await revokeOne.mutateAsync(selected.id);
    }
    setSelected(null);
  };

  return (
    <div className="space-y-6">
      <HeaderSection title="Sesiones del Staff" description="Consulta y revoca sesiones activas del panel administrativo." />
      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <TextField label="Buscar Staff" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
        <TextField label="ID de cuenta" value={accountId} onChange={(event) => { setAccountId(event.target.value); setPage(1); }} />
        <TextField label="Desde" type="date" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1); }} slotProps={{ inputLabel: { shrink: true } }} />
        <TextField label="Hasta" type="date" value={to} onChange={(event) => { setTo(event.target.value); setPage(1); }} slotProps={{ inputLabel: { shrink: true } }} />
      </Stack>
      {sessions.isError && (
        <Alert severity="error" action={<Button color="inherit" size="small" startIcon={<RefreshCcw size={16} />} onClick={() => void sessions.refetch()}>Reintentar</Button>}>
          No se pudo cargar las sesiones del Staff.
        </Alert>
      )}
      <Box>
        <DataTable
          data={rows}
          meta={sessions.data ? { ...sessions.data.meta, lastPage: Math.max(1, Math.ceil(sessions.data.meta.total / sessions.data.meta.limit)) } : undefined}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={(value) => { setLimit(value); setPage(1); }}
          isLoading={sessions.isPending}
          headerLabel={columns as HeaderItems[]}
          labelLoading="Cargando sesiones Staff..."
        />
      </Box>
      <Dialog open={Boolean(selected)} onClose={() => !pending && setSelected(null)}>
        <DialogTitle>{revokeScope === "all" ? "¿Revocar todas las sesiones?" : "¿Revocar sesión?"}</DialogTitle>
        <DialogContent><DialogContentText>{revokeScope === "all" ? `Todas las sesiones activas de ${selected?.email} se cerrarán inmediatamente.` : `La sesión de ${selected?.email} se cerrará inmediatamente.`}</DialogContentText></DialogContent>
        <DialogActions>
          <Button disabled={pending} onClick={() => setSelected(null)}>Cancelar</Button>
          <Button disabled={pending} color="warning" variant="contained" onClick={() => void confirmRevoke()}>Revocar</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
