import {
  Delete,
  DirectionsBus,
  People as PeopleIcon,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Button as MuiButton,
  Select,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";

import React from "react";
import { getServiceIcon } from "../../../utils/icons";
import type { Bus, BusService } from "../types/Bus.type";
import type { EditBusDto } from "../types/Route.type";
import {
  useDeleteBusService,
  useRoutes,
  useUpdateBuss,
} from "../hook/useBuses";

interface ServicesModalProps {
  open: boolean;
  onClose: () => void;
  selectedBus: Bus | null;
  onEditService?: (service: BusService) => void;
  onAddService: () => void;
  onDeleteService?: (serviceId: string) => void;
  onRefresh?: () => void; // <--- NUEVO
}

export const ServicesModal: React.FC<ServicesModalProps> = ({
  open,
  onClose,
  selectedBus,
  onAddService, onRefresh
}) => {
  const [editedBus, setEditedBus] = React.useState<Bus | null>(null);
  const [isEditing, setIsEditing] = React.useState(false);
  const [editingService, setEditingService] = React.useState<BusService | null>(
    null
  );
  const [snackbarOpen, setSnackbarOpen] = React.useState(false);

  const updateBusMutation = useUpdateBuss();
  const { data: routes } = useRoutes("RESERVED");
  const deleteBusService = useDeleteBusService();

  React.useEffect(() => {
    if (selectedBus) {
      setEditedBus(selectedBus);

      setIsEditing(false);
      setEditingService(null);
    }
  }, [selectedBus]);

  const handleInputChange = (field: keyof Bus, value: any) => {
    if (editedBus) {
      setEditedBus({
        ...editedBus,
        [field]: value,
      });
    }
  };

  const handleRouteChange = (routeId: string) => {
    if (!editedBus || !routes) return;
    const selectedRoute = routes.find((r) => r.id === routeId);

    if (selectedRoute) {
      setEditedBus({
        ...editedBus,
        route: selectedRoute,
      });
    } else {
      console.warn("⚠️ No se encontró una ruta con ese ID.");
    }
  };

  const handleSave = () => {
    if (!editedBus) return;
    const id = editedBus.id;

    const data: EditBusDto = {
      brand: editedBus.name,
      model: editedBus.model,
      plate: editedBus.plate,
      seatsTotal: editedBus.seatsTotal,
      type: editedBus.type,
      routeId: editedBus.route?.id,
    };

    updateBusMutation.mutate(
      { id, data },
      {
        onSuccess: () => {
          setIsEditing(false);
          setSnackbarOpen(true); onRefresh?.();
          handleClose();
          setTimeout(() => {
            handleClose();
          }, 1200);
        },
        onError: (error) => {
          console.error("Error al actualizar el vehículo:", error);

          setSnackbarOpen(true);
        },
      }
    );
  };

  const handleCancel = () => {
    setEditedBus(selectedBus);
    setIsEditing(false);
  };

  const handleEditToggle = () => {
    if (isEditing) {
      handleCancel();
    } else {
      setIsEditing(true);
    }
  };

  const handleClose = () => {
    setIsEditing(false);
    setEditingService(null);
    onClose();
  };

  const handleServiceChange = (field: keyof BusService, value: any) => {
    if (editingService) {
      setEditingService({
        ...editingService,
        [field]: value,
      });
    }
  };

  const handleDeleteService = (serviceId: string) => {
    if (!editedBus) return;
    const updatedServices = editedBus.services.filter(
      (service) => service.id !== serviceId
    );
    setEditedBus({
      ...editedBus,
      services: updatedServices,
    });
    deleteBusService.mutate(
      { serviceId, busId: editedBus.id },
      {
        onSuccess: () => {
          setSnackbarOpen(true);
        },
        onError: (error) => {
          console.error("Error al eliminar servicio:", error);
          setEditedBus((prev) =>
            prev
              ? {
                ...prev,
                services: [
                  ...prev.services,
                  editedBus.services.find((s) => s.id === serviceId)!,
                ],
              }
              : prev
          );
        },
      }
    );
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  return (
    <>
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="h6" component="span">
            {isEditing ? "Editar Vehículo" : "Detalles del Vehículo"} -{" "}
            {selectedBus?.plate}
          </Typography>
          <MuiButton
            onClick={handleEditToggle}
            variant={isEditing ? "outlined" : "contained"}
            size="small"
            color={isEditing ? "secondary" : "primary"}
          >
            {isEditing ? "Cancelar" : "Editar Vehículo"}
          </MuiButton>
        </DialogTitle>

        <DialogContent>
          {editedBus && (
            <Box sx={{ display: "flex", gap: 3, mt: 1 }}>
              {/* Información básica */}
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6" gutterBottom>
                  Información General
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemIcon>
                      <DirectionsBus />
                    </ListItemIcon>
                    {isEditing ? (
                      <TextField
                        fullWidth
                        size="small"
                        label="Modelo"
                        value={editedBus.model || ""}
                        onChange={(e) =>
                          handleInputChange("model", e.target.value)
                        }
                      />
                    ) : (
                      <ListItemText
                        primary="Modelo"
                        secondary={editedBus.model || "No especificado"}
                      />
                    )}
                  </ListItem>

                  <ListItem>
                    <ListItemIcon>
                      <PeopleIcon />
                    </ListItemIcon>
                    {isEditing ? (
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Capacidad"
                        value={editedBus.seatsTotal || ""}
                        onChange={(e) =>
                          handleInputChange(
                            "seatsTotal",
                            parseInt(e.target.value) || 0
                          )
                        }
                      />
                    ) : (
                      <ListItemText
                        primary="Capacidad"
                        secondary={`${editedBus.seatsTotal} pasajeros`}
                      />
                    )}
                  </ListItem>

                  <ListItem>
                    <ListItemIcon>
                      <DirectionsBus />
                    </ListItemIcon>
                    {isEditing ? (
                      <TextField
                        fullWidth
                        select
                        size="small"
                        label="Ruta"
                        value={editedBus.route?.id || ""}
                        onChange={(e) => handleRouteChange(e.target.value)}
                      >
                        {routes?.map((route) => (
                          <MenuItem key={route.id} value={route.id}>
                            {route.name}
                          </MenuItem>
                        ))}
                      </TextField>
                    ) : (
                      <ListItemText
                        primary="Ruta"
                        secondary={editedBus.route?.name || "No asignada"}
                      />
                    )}
                  </ListItem>

                  {/* Campos adicionales en modo edición */}
                  {isEditing && (
                    <>
                      <ListItem>
                        <ListItemIcon>
                          <DirectionsBus />
                        </ListItemIcon>
                        <TextField
                          fullWidth
                          size="small"
                          label="Placa"
                          value={editedBus.plate || ""}
                          onChange={(e) =>
                            handleInputChange("plate", e.target.value)
                          }
                        />
                      </ListItem>

                      <ListItem>
                        <ListItemIcon>
                          <DirectionsBus />
                        </ListItemIcon>
                        <FormControl fullWidth size="small">
                          <InputLabel>Tipo</InputLabel>
                          <Select
                            value={editedBus.type || "standard"}
                            label="Tipo"
                            onChange={(e) =>
                              handleInputChange("type", e.target.value)
                            }
                          >
                            <MenuItem value="standard">Estándar</MenuItem>
                            <MenuItem value="premium">Premium</MenuItem>
                            <MenuItem value="vip">VIP</MenuItem>
                          </Select>
                        </FormControl>
                      </ListItem>
                    </>
                  )}

                  {/* Campos de solo lectura cuando no está editando */}
                  {!isEditing && editedBus.type && (
                    <ListItem>
                      <ListItemIcon>
                        <DirectionsBus />
                      </ListItemIcon>
                      <ListItemText primary="Tipo" secondary={editedBus.type} />
                    </ListItem>
                  )}
                </List>
              </Box>

              {/* Servicios y características */}
              <Box sx={{ flex: 1 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Typography variant="h6">
                    Servicios y Características
                  </Typography>
                </Box>
                <Box sx={{ maxHeight: 300, overflow: "auto" }}>
                  {editedBus.services.length > 0 ? (
                    <Box
                      sx={{ display: "flex", flexDirection: "column", gap: 1 }}
                    >
                      {editedBus.services.map((servicio: BusService) => (
                        <Card
                          key={servicio.id}
                          variant="outlined"
                          sx={{ position: "relative" }}
                        >
                          <CardContent
                            sx={{ py: 1, "&:last-child": { pb: 1 } }}
                          >
                            {editingService?.id === servicio.id ? (
                              <Box
                                sx={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: 2,
                                }}
                              >
                                <TextField
                                  size="small"
                                  label="Nombre del servicio"
                                  value={editingService.name}
                                  onChange={(e) =>
                                    handleServiceChange("name", e.target.value)
                                  }
                                />
                              </Box>
                            ) : (
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                }}
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                  }}
                                >
                                  {getServiceIcon(servicio.icono)}
                                  <Typography variant="body2">
                                    {servicio.name}
                                  </Typography>
                                </Box>
                                {!isEditing && (
                                  <Box>
                                    <IconButton
                                      size="small"
                                      onClick={() =>
                                        handleDeleteService(servicio.id)
                                      }
                                      color="error"
                                    >
                                      <Delete />
                                    </IconButton>
                                  </Box>
                                )}
                              </Box>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="textSecondary">
                      Este vehículo no tiene servicios registrados.
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          {isEditing ? (
            <>
              <MuiButton onClick={handleCancel} color="inherit">
                Cancelar
              </MuiButton>
              <MuiButton
                onClick={handleSave}
                variant="contained"
                color="primary"
                disabled={updateBusMutation.isPending}
              >
                {updateBusMutation.isPending
                  ? "Guardando..."
                  : "Guardar Cambios"}
              </MuiButton>
            </>
          ) : (
            <>
              <MuiButton onClick={handleClose}>Cerrar</MuiButton>
              <MuiButton onClick={onAddService} variant="contained">
                Asignar Servicio
              </MuiButton>
            </>
          )}
        </DialogActions>
      </Dialog>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity="success"
          sx={{ width: "100%" }}
        >
          Vehículo actualizado correctamente
        </Alert>
      </Snackbar>
    </>
  );
};
