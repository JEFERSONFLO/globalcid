import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { useState } from "react";

import { getBusColumns } from "../getBusColumns";
import type { Bus } from "../../types/Bus.type";

interface BusesTableProps {
  buses: Bus[];
  onView: (bus: Bus) => void;
  ViewLayout: (bus: Bus) => void;
  onEdit?: (id: string) => void;
  onDelete: (id: string) => void;
  viewMode?: "table" | "card";
  selectedBuses: string[];
  onSelectBuses: React.Dispatch<React.SetStateAction<string[]>>;
}

export function BusesTable({ buses, onView, ViewLayout }: BusesTableProps) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(12);
  void setPage;
  void setRowsPerPage;
  const paginatedBuses = buses.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );
  const handleViewLayout = (bus: Bus) => {
    ViewLayout(bus)
  };
  return (
    <DataGrid
      rows={paginatedBuses}
      columns={getBusColumns(
        onView,
        handleViewLayout
      )}
      getRowId={(row) => row.id}
      slots={{ toolbar: GridToolbar }}
      slotProps={{
        toolbar: {
          showQuickFilter: true,
          printOptions: { disableToolbarButton: true },
          csvOptions: { disableToolbarButton: true },
        },
      }}
      checkboxSelection
      initialState={{
        pagination: {
          paginationModel: { pageSize: 10, page: 0 },
        },
      }}
      sx={{
        "& .MuiDataGrid-cell": {
          borderBottom: "1px solid",
          borderColor: "divider",
        },
        "& .MuiDataGrid-columnHeaders": {
          borderBottom: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.paper",
        },
        "& .MuiDataGrid-row:hover": {
          backgroundColor: "action.hover",
        },
        "& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus": {
          outline: "none",
        },
        "& .MuiDataGrid-toolbarContainer": {
          p: 1,
          borderBottom: "1px solid",
          borderColor: "divider",
        },
      }}
    />
  );
}
