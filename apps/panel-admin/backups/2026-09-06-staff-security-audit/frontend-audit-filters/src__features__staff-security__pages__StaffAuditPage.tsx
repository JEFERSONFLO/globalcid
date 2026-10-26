import { Alert, Box, Button } from "@mui/material";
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
  const audit = useStaffAuditLogs({ page, limit });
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
      {audit.isError && <Alert severity="error" action={<Button color="inherit" size="small" startIcon={<RefreshCcw size={16} />} onClick={() => void audit.refetch()}>Reintentar</Button>}>No se pudo cargar la auditoría Staff.</Alert>}
      <Box><DataTable data={rows} meta={audit.data ? { ...audit.data.meta, lastPage: Math.max(1, Math.ceil(audit.data.meta.total / audit.data.meta.limit)) } : undefined} page={page} limit={limit} onPageChange={setPage} onLimitChange={(value) => { setLimit(value); setPage(1); }} isLoading={audit.isPending} headerLabel={columns as HeaderItems[]} labelLoading="Cargando auditoría Staff..." /></Box>
    </div>
  );
}
