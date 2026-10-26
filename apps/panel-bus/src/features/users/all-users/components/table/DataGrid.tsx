import {
  Avatar,
  Card,
  CardContent,
  Chip,
  Grid as MuiGrid,
  TablePagination,
  Typography,
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import type { User } from "../../types/uset.type";
import { getUserColumns } from "./Columns";
import { useState } from "react";

interface UsersTableProps {
  users: User[];
  onView: (user: User) => void;
  onEdit: (indexId: number) => void;
  onDelete: (indexId: number) => void;
  viewMode: "table" | "card";
  selectedUsers: number[];
  onSelectUsers: React.Dispatch<React.SetStateAction<number[]>>;
}

export function UsersTable({
  users,
  onView,
  onEdit,
  onDelete,
  viewMode,
}: UsersTableProps) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(12);

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedUsers = users.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  if (viewMode === "card") {
    return (
      <>
        <MuiGrid container spacing={2}>
          {paginatedUsers.map((user) => (
            <Card
              key={user.indexId}
              variant="outlined"
              sx={{ display: "flex", alignItems: "center", p: 2, gap: 2 }}
              onClick={() => onView(user)}
            >
              <Avatar src={user.avatar} alt={user.name} />
              <CardContent sx={{ width: "210px" }}>
                <Typography variant="subtitle1">{user.name}</Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  noWrap
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {user.email}
                </Typography>

                <Chip
                  label={user.status}
                  color={
                    user.status === "Active"
                      ? "success"
                      : user.status === "PENDING"
                        ? "warning"
                        : "error"
                  }
                  size="small"
                  sx={{ mt: 1 }}
                />
              </CardContent>
            </Card>
          ))}
        </MuiGrid>
        <TablePagination
          component="div"
          count={users.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[12, 24, 48]}
        />
      </>
    );
  }

  // modo tabla por defecto
  return (
    <DataGrid
      rows={users}
      columns={getUserColumns(onView, onEdit, onDelete)}
      getRowId={(row) => row.indexId}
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
        '& .MuiDataGrid-cell': {
          borderBottom: '1px solid',
          borderColor: 'divider',
        },
        '& .MuiDataGrid-columnHeaders': {
          borderBottom: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
        },
        '& .MuiDataGrid-row:hover': {
          backgroundColor: 'action.hover',
        },
        '& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus': {
          outline: 'none',
        },
        '& .MuiDataGrid-toolbarContainer': {
          p: 1,
          borderBottom: '1px solid',
          borderColor: 'divider',
        },
      }}
    />
  );
}
