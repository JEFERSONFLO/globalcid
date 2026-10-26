import {
  Avatar,
  Box,
  Chip,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { HeaderSection } from "../../../../ui/HeaderSection";
import { SnackbarUI } from "../../../../ui/Snack/Snackbar";
import { CustomCompanyDialog } from "../components/CustomUserDialog";

import { Block } from "@mui/icons-material";
import { CheckCircle, ViewIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { HeaderItems } from "../../../../ui/Tables/DataTable";
import DataTable from "../../../../ui/Tables/DataTable";
import type { Types } from "../../companyAdd/types/types";
import { useListCompanies } from "../hooks/useCompanies";
import { useCompaniesLogic } from "../hooks/useCompaniesLogic";
import type { Companie } from "../services/companies.service";
import { FilterPanel } from "../../../../ui/filter/FilterTable";

const CompanyPage = () => {
  const { data: companies = [], isPending } = useListCompanies();

  const {
    filteredCompanies,
    selectedCompany,
    openDialog,
    searchText,
    statusFilter,
    snackbar,

    setSearchText,
    setStatusFilter,
    setSnackbar,

    handleViewDetails,
    handleEditCompany,
    handleDeleteCompany,
    handleExportData,
    handleCloseDialog,
    handleSuspendActive,
  } = useCompaniesLogic(companies);

  const data = [
    {
      label: "Logo",
      key: "publicData.logoUrl",
      render: (_: any, row: Companie) => (
        <Avatar
          src={row.publicData?.logoUrl}
          alt={row.name}
          sx={{ width: 36, height: 36 }}
        />
      ),
    },
    {
      label: "Nombre",
      key: "name",
    },
    {
      label: "RUC",
      key: "ruc",
    },
    {
      label: "Dirección",
      key: "Address",
    },
    {
      label: "Celular",
      key: "phone",
    },
    {
      label: "Estado",
      key: "status",
      render: (value: Companie["status"]) => {
        const statusMap: Record<
          string,
          {
            label: string;
            color: "success" | "warning" | "error" | "default";
          }
        > = {
          ACTIVE: { label: "Activo", color: "success" },
          SUSPENDED: { label: "Suspendido", color: "warning" },
          PENDING: { label: "Pendiente", color: "warning" },
        };

        const status = statusMap[value] ?? {
          label: value ?? "Desconocido",
          color: "default",
        };

        return <Chip label={status.label} color={status.color} size="small" />;
      },
    },
    {
      label: "Tipo",
      key: "type",
      render: (value: Types) => {
        const map: Record<Exclude<Types, undefined | null>, string> = {
          EMPRESA: "Empresa",
          INDEPENDIENTE: "Independiente",
        };

        return <Chip label={value ? map[value] : "Desconocido"} size="small" />;
      },
    },
    {
      label: "Acciones",
      key: "id",
      render: (_: any, row: Companie) => {
        const isActive = row.status === "ACTIVE";

        return (
          <Stack direction="row" spacing={1}>
            <IconButton onClick={() => handleViewDetails(row)}>
              <ViewIcon />
            </IconButton>

            <IconButton onClick={() => handleSuspendActive(row.id)}>
              {isActive ? (
                <Block color="error" />
              ) : (
                <CheckCircle color="success" />
              )}
            </IconButton>
          </Stack>
        );
      },
    },
  ] satisfies Array<{
    label: string;
    key: keyof Companie | "publicData.logoUrl";
    render?: (value: any, row: Companie) => ReactNode;
  }>;

  const headers: HeaderItems[] = data;

  return (
    <div className="space-y-6">
      <HeaderSection
        title="Listado de empresas registradas"
        description="Consulta, administra y supervisa las empresas registradas en la plataforma, revisando su información y estado."
      />
      <FilterPanel
        searchText={searchText}
        setSearchText={setSearchText}
        searchLabel="Buscar empresa, RUC o teléfono"
        filters={[
          {
            key: "status",
            label: "Estado",
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              {
                label: "Activo",
                value: "ACTIVE",
              },
              {
                label: "Suspendido",
                value: "SUSPENDED",
              },
              {
                label: "Pendiente",
                value: "PENDING",
              },
            ],
          },
        ]}
        handleExportData={handleExportData}
        showExport
      />
      <DataTable
        data={filteredCompanies}
        isLoading={isPending}
        headerLabel={headers}
        labelLoading="carando items..."
      />

      {/* Dialogo */}
      <CustomCompanyDialog
        open={openDialog}
        onClose={handleCloseDialog}
        title="Detalles de la Empresa"
        company={selectedCompany!}
        showEditButton={true}
        showDeleteButton={true}
        onEditClick={(id) => handleEditCompany(id)}
        onDeleteClick={(id) => handleDeleteCompany(id)}
      >
        {selectedCompany && (
          <Box
            display="grid"
            gridTemplateColumns="repeat(auto-fill, minmax(300px, 1fr))"
            gap={3}
          >
            <Box>
              <Typography variant="subtitle1" gutterBottom>
                Información General
              </Typography>
              <Typography variant="body2">
                <strong>RUC:</strong> {selectedCompany.ruc}
              </Typography>
              <Typography variant="body2">
                <strong>Teléfono:</strong> {selectedCompany.phone}
              </Typography>
              <Typography variant="body2">
                <strong>Dirección:</strong> {selectedCompany.Address}
              </Typography>
              <Typography variant="body2">
                <strong>Estado:</strong> {selectedCompany.status}
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle1" gutterBottom>
                Información Pública
              </Typography>
              <Typography variant="body2">
                <strong>Sitio web:</strong>{" "}
                {selectedCompany?.publicData?.website ||
                  "No Cuenta con sisito web"}
              </Typography>
              <Typography variant="body2">
                <strong>Descripción:</strong>{" "}
                {selectedCompany?.publicData?.description || "Sin Descripción"}
              </Typography>
            </Box>
          </Box>
        )}
      </CustomCompanyDialog>

      {/* Notificaciones */}
      <SnackbarUI
        open={snackbar.open}
        message={snackbar.message}
        severity="info"
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        sx={{ width: "100%" }}
      />
    </div>
  );
};

export default CompanyPage;
