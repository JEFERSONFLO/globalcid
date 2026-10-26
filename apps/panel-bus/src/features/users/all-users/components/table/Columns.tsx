import { Avatar, Chip } from "@mui/material";
import {
  GridActionsCellItem,
  type GridColDef,
  type GridRowParams,
} from "@mui/x-data-grid";
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
} from "@mui/icons-material";
import type { User } from "../../types/uset.type";

export const getUserColumns = (
  handleViewDetails: (user: User) => void,
  handleEditUser: (indexId: number) => void,
  handleDeleteUser: (indexId: number) => void
): GridColDef<User>[] => [
  {
    field: "avatar",
    headerName: "",
    width: 60,
    renderCell: (params) => <Avatar src={params.value} alt={params.row.name} />,
    sortable: false,
    filterable: false,
  },
  {
    field: "name",
    headerName: "Nombre",
    flex: 1,
    minWidth: 150,
  },
  {
    field: "email",
    headerName: "Email",
    flex: 1,
    minWidth: 200,
  },
  {
    field: "role",
    headerName: "Rol",
    width: 120,
  },
  {
    field: "status",
    headerName: "Estado",
    width: 120,
    renderCell: (params) => {
      const color =
        params.value === "active"
          ? "success"
          : params.value === "pending"
          ? "warning"
          : "error";
      return <Chip label={params.value} color={color as any} size="small" />;
    },
  },
  {
    field: "lastLogin",
    headerName: "Último acceso",
    width: 180,
    valueFormatter: (params: any) => new Date(params.value).toLocaleString(),
  },
  {
    field: "actions",
    type: "actions",
    headerName: "Acciones",
    width: 120,
    getActions: (params: GridRowParams<User>) => [
      <GridActionsCellItem
        icon={<ViewIcon />}
        label="Ver detalles"
        onClick={() => handleViewDetails(params.row)}
      />,
      <GridActionsCellItem
        icon={<EditIcon />}
        label="Editar"
        onClick={() => handleEditUser(params.row.indexId)}
        showInMenu
      />,
      <GridActionsCellItem
        icon={<DeleteIcon />}
        label="Eliminar"
        onClick={() => handleDeleteUser(params.row.indexId)}
        showInMenu
      />,
    ],
  },
];
