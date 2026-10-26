
import { useEffect, useState } from "react";
import type { SnackbarState } from "../../../../components/types/SnackbarState";

import type { Companie } from "../services/companies.service";
import { useToggleStatus } from "./useCompanies";

export const useCompaniesLogic = (companies: Companie[] = []) => {
  const [selectedCompany, setSelectedCompany] = useState<Companie | null>(null);
  const [openDialog, setOpenDialog] = useState<boolean>(false);

  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    severity: "success",
  });

  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [localCompanies, setLocalCompanies] = useState<Companie[]>([]);
  const { mutate: toggleStatus } = useToggleStatus();
  useEffect(() => {
    if (companies.length) setLocalCompanies(companies);
  }, [companies]);

  // -------------------------
  // 🔍 FILTROS Y BUSQUEDA
  // -------------------------

  const filteredCompanies = localCompanies.filter((company) => {
    const name = company.name || "";
    const ruc = company.ruc || "";
    const address = company.Address || "";

    const matchesSearch =
      name.toLowerCase().includes(searchText.toLowerCase()) ||
      ruc.includes(searchText) ||
      address.toLowerCase().includes(searchText.toLowerCase());

    const matchesStatus = statusFilter ? company.status === statusFilter : true;

    return matchesSearch && matchesStatus;
  });

  // -------------------------
  // 🔎 DETALLES
  // -------------------------

  const handleViewDetails = (company: Companie) => {
    setSelectedCompany(company);
    setOpenDialog(true);
  };
  const handleSuspendActive = (id: string) => {
    toggleStatus(id, {
      onSuccess: () => {
        setSnackbar({
          open: true,
          message: "Estado actualizado correctamente",
          severity: "success",
        });
      },
      onError: () => {
        setSnackbar({
          open: true,
          message: "Error al cambiar estado",
          severity: "error",
        });
      },
    });
  };
  // -------------------------
  // ✏ EDITAR
  // -------------------------

  const handleEditCompany = (companyId: string) => {
    console.log("Editar empresa", companyId);

    setSnackbar({
      open: true,
      message: "Modo edición activado",
      severity: "info",
    });
  };

  // -------------------------
  // 🗑 ELIMINAR
  // -------------------------

  const handleDeleteCompany = (companyId: string) => {
    if (!window.confirm("¿Estás seguro de eliminar esta empresa?")) return;

    setLocalCompanies((prev) => prev.filter((c) => c.id !== companyId));

    setSnackbar({
      open: true,
      message: "Empresa eliminada correctamente",
      severity: "success",
    });
  };

  // -------------------------
  // 🗑 ELIMINACIÓN MASIVA
  // -------------------------

  const handleBulkDelete = () => {
    if (selectedCompanies.length === 0) return;

    if (
      !window.confirm(
        `¿Eliminar ${selectedCompanies.length} empresas seleccionadas?`
      )
    )
      return;

    setLocalCompanies((prev) =>
      prev.filter((company) => !selectedCompanies.includes(company.id))
    );

    setSelectedCompanies([]);

    setSnackbar({
      open: true,
      message: "Empresas eliminadas correctamente",
      severity: "success",
    });
  };

  // -------------------------
  // 📤 EXPORTAR
  // -------------------------

  const handleExportData = async () => {
   
  };

  // -------------------------
  // 🔚 CERRAR DIALOG
  // -------------------------

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedCompany(null);
  };

  // -------------------------
  // 📤 RETURN
  // -------------------------

  return {
    // states
    selectedCompany,
    localCompanies,
    filteredCompanies,
    openDialog,
    searchText,
    statusFilter,
    selectedCompanies,
    snackbar,

    // setters
    setSearchText,
    setStatusFilter,
    setSelectedCompanies,
    setSnackbar,

    // handlers
    handleViewDetails,
    handleEditCompany,
    handleDeleteCompany,
    handleBulkDelete,
    handleExportData,
    handleCloseDialog,
    handleSuspendActive,
  };
};
