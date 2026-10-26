import {
  Alert,
  CircularProgress,
  Snackbar,
  useTheme
} from "@mui/material";
import {
  BarChart,
  Briefcase,
  Building,
  Eye,
  FileText,
  Settings,
  Shield,
  UserPlus,
  Users
} from "lucide-react";
import { useState } from "react";

import { useListCompanies } from "../../companies/companyList/hooks/useCompanies";
import DeleteAlertCompanyRole from "../components/companyRoles/alerts/delete.alert.company.role";
import AssignamentPermissionByComapnies from "../components/companyRoles/assignament.modal";
import FilterSearch from "../components/companyRoles/filterSearch";
import Header from "../components/companyRoles/header";
import Statistics from "../components/companyRoles/statistics";
import TableCompanyRole from "../components/companyRoles/table/table.company.role";
import {
  useRoleCompanies
} from "../hooks/useRole.Companies";
import type { RoleResponse } from "../interface/role.comapnies.interface";



const CompanyRoles = () => {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCompany, setSelectedCompany] = useState<string>("all");
  const [selectedRole, setSelectedRole] = useState<RoleResponse | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  const {
    data: roles = [],
    isLoading: isLoadingRoles,
    error: rolesError,
  } = useRoleCompanies();
  const {
    data: companies = []
  } = useListCompanies()


  const getModuleFromKey = (key: string): string => {
    const parts = key.split(".");
    if (parts.length > 1) {
      return parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    }
    return "General";
  };



  const filteredRoles = roles.filter((role) => {
    const matchesSearch =
      role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.company?.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCompany =
      selectedCompany === "all" || role.company?.id === selectedCompany;

    return matchesSearch && matchesCompany;
  });





  const handleEditRole = (role: RoleResponse) => {
    if (role.isSystem) {
      setNotification({
        open: true,
        message: "Los roles del sistema no se pueden editar",
        severity: "error",
      });
      return;
    }

    setSelectedRoleId(role.id);

  };

  const getPermissionColor = (module: string) => {
    const colors = {
      Usuarios: theme.palette.primary.main,
      Seguridad: theme.palette.error.main,
      Reportes: theme.palette.info.main,
      Configuración: theme.palette.warning.main,
      Datos: theme.palette.success.main,
      Equipo: theme.palette.secondary.main,
      Aprobaciones: theme.palette.primary.light,
      Analítica: theme.palette.info.light,
      Proyectos: theme.palette.success.light,
      Tareas: theme.palette.warning.light,
      Operaciones: theme.palette.secondary.light,
      Finanzas: theme.palette.primary.dark,
      Inventario: theme.palette.success.dark,
      General: theme.palette.grey[500],
    };
    return colors[module as keyof typeof colors] || theme.palette.grey[500];
  };



  const getCompanyColor = (companyId: string) => {
    const colors = [
      theme.palette.primary.main,
      theme.palette.secondary.main,
      theme.palette.info.main,
      theme.palette.success.main,
      theme.palette.warning.main,
      theme.palette.error.main,
    ];
    return colors[parseInt(companyId) % colors.length];
  };

  const getModuleIcon = (module: string) => {
    const icons = {
      Usuarios: Users,
      Seguridad: Shield,
      Reportes: BarChart,
      Configuración: Settings,
      Datos: FileText,
      Equipo: UserPlus,
      Aprobaciones: Eye,
      Analítica: BarChart,
      Proyectos: Briefcase,
      Tareas: FileText,
      Operaciones: Settings,
      Finanzas: BarChart,
      Inventario: Briefcase,
      General: Settings,
    };
    return icons[module as keyof typeof icons] || Settings;
  };
  const companiesWithRoles = Array.from(
    new Set(roles.map((r) => r.company?.id))
  ).length;
  const systemRolesCount = roles.filter((r) => r.isSystem).length;
  if (isLoadingRoles) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </div>
    );
  }

  if (rolesError) {
    return (
      <div style={{ padding: "24px" }}>
        <Alert severity="error">
          Error al cargar los datos:{" "}
          {rolesError?.message}
        </Alert>
      </div>
    );
  }

  return (
    <div style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto" }}>

      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={() => setNotification({ ...notification, open: false })}
          severity={notification.severity}
          sx={{ width: "100%" }}
        >
          {notification.message}
        </Alert>
      </Snackbar>

      {/* Header */}
      <Header theme={theme} />

      {/* Estadísticas */}
      <Statistics
        theme={theme}
        companiesWithRoles={companiesWithRoles}
        roles={roles}
        systemRolesCount={systemRolesCount}
      />
      {/* Filtros y búsqueda */}
      <FilterSearch
        theme={theme}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        selectedCompany={selectedCompany}
        setSelectedCompany={setSelectedCompany}
        companies={companies}
      />

      {/* Tabla de roles */}
      <div
        style={{
          background: theme.palette.background.paper,
          borderRadius: "12px",
          overflow: "hidden",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <TableCompanyRole
          theme={theme}
          getCompanyColor={getCompanyColor}
          handleEditRole={handleEditRole}
          setShowDeleteConfirm={setShowDeleteConfirm}
          setSelectedRoleId={setSelectedRoleId}
          filteredRoles={filteredRoles}
          setSelectedRole={setSelectedRole}
        />
      </div>

      {/* Mensaje si no hay resultados */}
      {filteredRoles.length === 0 && !isLoadingRoles && (
        <div
          style={{
            textAlign: "center",
            padding: "48px 24px",
            color: theme.palette.text.secondary,
          }}
        >
          <Building size={48} style={{ marginBottom: "16px", opacity: 0.5 }} />
          <h3
            style={{ margin: "0 0 8px 0", color: theme.palette.text.primary }}
          >
            No se encontraron roles
          </h3>
          <p style={{ margin: 0 }}>
            {searchTerm || selectedCompany !== "all"
              ? "Intenta con otros criterios de búsqueda"
              : "No hay roles configurados"}
          </p>
        </div>
      )}

      {/* */}
      <AssignamentPermissionByComapnies
        showDialog={showDialog}
        setShowDialog={setShowDialog}
        setSelectedRoleId={setSelectedRoleId}
        theme={theme}
        getCompanyColor={getCompanyColor}
        getModuleIcon={getModuleIcon}
        getModuleFromKey={getModuleFromKey}
        getPermissionColor={getPermissionColor}
        selectedRoleId={selectedRoleId!}
        setNotification={setNotification}
      />

      {/* Diálogo de confirmación para eliminar */}
      {selectedRole && !selectedRole.isSystem && (
        <DeleteAlertCompanyRole
          showDeleteConfirm={showDeleteConfirm}
          setShowDeleteConfirm={setShowDeleteConfirm}
          theme={theme}
          selectedRole={selectedRole}
        />
      )}
    </div>
  );
};

export default CompanyRoles;