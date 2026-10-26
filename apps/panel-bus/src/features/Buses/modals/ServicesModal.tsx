import {
  Delete,
  DirectionsBus,
  People as PeopleIcon,
} from "@mui/icons-material";
import { useTheme } from "@mui/material";
import React, { useState, useEffect } from "react";
import { getServiceIcon } from "../../../utils/icons";
import {
  useDeleteBusService,
  useRoutes,
  useUpdateBuss,
} from "../hook/useBuses";
import type { Bus, BusService } from "../types/Bus.type";
import type { EditBusDto } from "../types/Route.type";
import { AddServiceModal } from "./AddServiceModal";

interface ServicesModalProps {
  open: boolean;
  onClose: () => void;
  selectedBus: Bus | null;
  onEditService?: (service: BusService) => void;

  onDeleteService?: (serviceId: string) => void;
  onRefresh?: () => void;
  canEdit: boolean;
  canManageServices: boolean;
}

export const ViewBusModal: React.FC<ServicesModalProps> = ({
  open,
  onClose,
  selectedBus,
  onRefresh,
  canEdit,
  canManageServices,
}) => {
  const theme = useTheme();
  const [editedBus, setEditedBus] = useState<Bus | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingService, setEditingService] = useState<BusService | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");
  const [serviceDialogOpen, setServiceDialogOpen] = useState(false);

  const updateBusMutation = useUpdateBuss();
  const { data: routes } = useRoutes("RESERVED");
  const deleteBusService = useDeleteBusService();

  useEffect(() => {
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
    if (!editedBus || !canEdit) return;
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
          setSnackbarMessage("Vehículo actualizado correctamente");
          setSnackbarSeverity("success");
          setSnackbarOpen(true);
          onRefresh?.();
          setTimeout(() => {
            handleClose();
          }, 1200);
        },
        onError: (error) => {
          console.error("Error al actualizar el vehículo:", error);
          setSnackbarMessage("Error al actualizar el vehículo");
          setSnackbarSeverity("error");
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
    if (!canEdit) return;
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
    if (!editedBus || !canManageServices) return;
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
          setSnackbarMessage("Servicio eliminado correctamente");
          setSnackbarSeverity("success");
          setSnackbarOpen(true);
        },
        onError: (error) => {
          console.error("Error al eliminar servicio:", error);
          setSnackbarMessage("Error al eliminar servicio");
          setSnackbarSeverity("error");
          setSnackbarOpen(true);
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

  if (!open) return null;

  return (
    <>
      {/* Overlay */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 50,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
        }}
        onClick={handleClose}
      >
        {/* Modal */}
        <div
          style={{
            backgroundColor: theme.palette.background.paper,
            borderRadius: '12px',
            maxWidth: '900px',
            width: '100%',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: theme.shadows[10],
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1.5rem 1.5rem 0.5rem 1.5rem',
              borderBottom: `1px solid ${theme.palette.divider}`,
            }}
          >
            <div>
              <span
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 600,
                  color: theme.palette.text.primary,
                }}
              >
                {isEditing ? "Editar Vehículo" : "Detalles del Vehículo"}
              </span>
              <span
                style={{
                  fontSize: '0.875rem',
                  color: theme.palette.text.secondary,
                  fontWeight: 400,
                }}
              >
                {" "}- {selectedBus?.plate}
              </span>
            </div>
            {canEdit && <button
              onClick={handleEditToggle}
              style={{
                padding: '0.25rem 1rem',
                borderRadius: '6px',
                fontWeight: 500,
                fontSize: '0.75rem',
                border: isEditing ? `1px solid ${theme.palette.divider}` : 'none',
                cursor: 'pointer',
                backgroundColor: isEditing ? 'transparent' : theme.palette.primary.main,
                color: isEditing ? theme.palette.text.primary : '#fff',
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!isEditing) {
                  e.currentTarget.style.backgroundColor = theme.palette.primary.dark;
                } else {
                  e.currentTarget.style.backgroundColor = theme.palette.action.hover;
                }
              }}
              onMouseLeave={(e) => {
                if (!isEditing) {
                  e.currentTarget.style.backgroundColor = theme.palette.primary.main;
                } else {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              {isEditing ? "Cancelar" : "Editar Vehículo"}
            </button>}
          </div>

          {/* Content */}
          <div
            style={{
              padding: '1.5rem',
              overflowY: 'auto',
              flex: 1,
            }}
          >
            {editedBus && (
              <div
                style={{
                  display: 'flex',
                  gap: '1.5rem',
                  marginTop: '0.25rem',
                }}
              >
                {/* Información básica */}
                <div style={{ flex: 1 }}>
                  <h6
                    style={{
                      fontSize: '1.125rem',
                      fontWeight: 600,
                      marginBottom: '0.75rem',
                      color: theme.palette.text.primary,
                    }}
                  >
                    Información General
                  </h6>
                  <ul
                    style={{
                      listStyle: 'none',
                      padding: 0,
                      margin: 0,
                    }}
                  >
                    <li
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0.5rem 0',
                        gap: '0.75rem',
                        borderBottom: `1px solid ${theme.palette.divider}`,
                      }}
                    >
                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '2rem',
                          height: '2rem',
                          color: theme.palette.text.secondary,
                        }}
                      >
                        <DirectionsBus style={{ fontSize: '1.25rem' }} />
                      </span>
                      {isEditing ? (
                        <input
                          type="text"
                          style={{
                            width: '100%',
                            padding: '0.5rem 0.75rem',
                            fontSize: '0.875rem',
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: '6px',
                            backgroundColor: theme.palette.background.paper,
                            color: theme.palette.text.primary,
                            outline: 'none',
                          }}
                          placeholder="Modelo"
                          value={editedBus.model || ""}
                          onChange={(e) => handleInputChange("model", e.target.value)}
                        />
                      ) : (
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontSize: '0.75rem',
                              color: theme.palette.text.secondary,
                              fontWeight: 500,
                            }}
                          >
                            Modelo
                          </div>
                          <div
                            style={{
                              fontSize: '0.875rem',
                              color: theme.palette.text.primary,
                            }}
                          >
                            {editedBus.model || "No especificado"}
                          </div>
                        </div>
                      )}
                    </li>

                    <li
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0.5rem 0',
                        gap: '0.75rem',
                        borderBottom: `1px solid ${theme.palette.divider}`,
                      }}
                    >
                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '2rem',
                          height: '2rem',
                          color: theme.palette.text.secondary,
                        }}
                      >
                        <PeopleIcon style={{ fontSize: '1.25rem' }} />
                      </span>
                      {isEditing ? (
                        <input
                          type="number"
                          style={{
                            width: '100%',
                            padding: '0.5rem 0.75rem',
                            fontSize: '0.875rem',
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: '6px',
                            backgroundColor: theme.palette.background.paper,
                            color: theme.palette.text.primary,
                            outline: 'none',
                          }}
                          placeholder="Capacidad"
                          value={editedBus.seatsTotal || ""}
                          onChange={(e) =>
                            handleInputChange(
                              "seatsTotal",
                              parseInt(e.target.value) || 0
                            )
                          }
                        />
                      ) : (
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontSize: '0.75rem',
                              color: theme.palette.text.secondary,
                              fontWeight: 500,
                            }}
                          >
                            Capacidad
                          </div>
                          <div
                            style={{
                              fontSize: '0.875rem',
                              color: theme.palette.text.primary,
                            }}
                          >
                            {`${editedBus.seatsTotal} pasajeros`}
                          </div>
                        </div>
                      )}
                    </li>

                    <li
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0.5rem 0',
                        gap: '0.75rem',
                        borderBottom: `1px solid ${theme.palette.divider}`,
                      }}
                    >
                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '2rem',
                          height: '2rem',
                          color: theme.palette.text.secondary,
                        }}
                      >
                        <DirectionsBus style={{ fontSize: '1.25rem' }} />
                      </span>
                      {isEditing ? (
                        <select
                          style={{
                            width: '100%',
                            padding: '0.5rem 0.75rem',
                            fontSize: '0.875rem',
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: '6px',
                            backgroundColor: theme.palette.background.paper,
                            color: theme.palette.text.primary,
                            outline: 'none',
                            cursor: 'pointer',
                          }}
                          value={editedBus.route?.id || ""}
                          onChange={(e) => handleRouteChange(e.target.value)}
                        >
                          {routes?.map((route) => (
                            <option key={route.id} value={route.id}>
                              {route.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontSize: '0.75rem',
                              color: theme.palette.text.secondary,
                              fontWeight: 500,
                            }}
                          >
                            Ruta
                          </div>
                          <div
                            style={{
                              fontSize: '0.875rem',
                              color: theme.palette.text.primary,
                            }}
                          >
                            {editedBus.route?.name || "No asignada"}
                          </div>
                        </div>
                      )}
                    </li>

                    {isEditing && (
                      <>
                        <li
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '0.5rem 0',
                            gap: '0.75rem',
                            borderBottom: `1px solid ${theme.palette.divider}`,
                          }}
                        >
                          <span
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '2rem',
                              height: '2rem',
                              color: theme.palette.text.secondary,
                            }}
                          >
                            <DirectionsBus style={{ fontSize: '1.25rem' }} />
                          </span>
                          <input
                            type="text"
                            style={{
                              width: '100%',
                              padding: '0.5rem 0.75rem',
                              fontSize: '0.875rem',
                              border: `1px solid ${theme.palette.divider}`,
                              borderRadius: '6px',
                              backgroundColor: theme.palette.background.paper,
                              color: theme.palette.text.primary,
                              outline: 'none',
                            }}
                            placeholder="Placa"
                            value={editedBus.plate || ""}
                            onChange={(e) => handleInputChange("plate", e.target.value)}
                          />
                        </li>

                        <li
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '0.5rem 0',
                            gap: '0.75rem',
                            borderBottom: `1px solid ${theme.palette.divider}`,
                          }}
                        >
                          <span
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '2rem',
                              height: '2rem',
                              color: theme.palette.text.secondary,
                            }}
                          >
                            <DirectionsBus style={{ fontSize: '1.25rem' }} />
                          </span>
                          <select
                            style={{
                              width: '100%',
                              padding: '0.5rem 0.75rem',
                              fontSize: '0.875rem',
                              border: `1px solid ${theme.palette.divider}`,
                              borderRadius: '6px',
                              backgroundColor: theme.palette.background.paper,
                              color: theme.palette.text.primary,
                              outline: 'none',
                              cursor: 'pointer',
                            }}
                            value={editedBus.type || "standard"}
                            onChange={(e) => handleInputChange("type", e.target.value)}
                          >
                            <option value="standard">Estándar</option>
                            <option value="premium">Premium</option>
                            <option value="vip">VIP</option>
                          </select>
                        </li>
                      </>
                    )}

                    {!isEditing && editedBus.type && (
                      <li
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '0.5rem 0',
                          gap: '0.75rem',
                        }}
                      >
                        <span
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '2rem',
                            height: '2rem',
                            color: theme.palette.text.secondary,
                          }}
                        >
                          <DirectionsBus style={{ fontSize: '1.25rem' }} />
                        </span>
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontSize: '0.75rem',
                              color: theme.palette.text.secondary,
                              fontWeight: 500,
                            }}
                          >
                            Tipo
                          </div>
                          <div
                            style={{
                              fontSize: '0.875rem',
                              color: theme.palette.text.primary,
                            }}
                          >
                            {editedBus.type}
                          </div>
                        </div>
                      </li>
                    )}
                  </ul>
                </div>

                {/* Servicios y características */}
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.75rem',
                    }}
                  >
                    <h6
                      style={{
                        fontSize: '1.125rem',
                        fontWeight: 600,
                        color: theme.palette.text.primary,
                      }}
                    >
                      Servicios y Características
                    </h6>
                  </div>
                  <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {editedBus.services.length > 0 ? (
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.25rem',
                        }}
                      >
                        {editedBus.services.map((servicio: BusService) => (
                          <div
                            key={servicio.id}
                            style={{
                              border: `1px solid ${theme.palette.divider}`,
                              borderRadius: '8px',
                              padding: '0.5rem 0.75rem',
                              marginBottom: '0.5rem',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}
                          >
                            {editingService?.id === servicio.id ? (
                              <div
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '0.5rem',
                                  width: '100%',
                                }}
                              >
                                <input
                                  type="text"
                                  style={{
                                    width: '100%',
                                    padding: '0.5rem 0.75rem',
                                    fontSize: '0.875rem',
                                    border: `1px solid ${theme.palette.divider}`,
                                    borderRadius: '6px',
                                    backgroundColor: theme.palette.background.paper,
                                    color: theme.palette.text.primary,
                                    outline: 'none',
                                  }}
                                  placeholder="Nombre del servicio"
                                  value={editingService.name}
                                  onChange={(e) =>
                                    handleServiceChange("name", e.target.value)
                                  }
                                />
                              </div>
                            ) : (
                              <>
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                  }}
                                >
                                  {getServiceIcon(servicio.icono)}
                                  <span
                                    style={{
                                      fontSize: '0.875rem',
                                      color: theme.palette.text.primary,
                                    }}
                                  >
                                    {servicio.name}
                                  </span>
                                </div>
                                {!isEditing && canManageServices && (
                                  <button
                                    style={{
                                      padding: '0.25rem',
                                      borderRadius: '6px',
                                      border: 'none',
                                      cursor: 'pointer',
                                      backgroundColor: 'transparent',
                                      color: theme.palette.error.main,
                                      transition: 'color 0.2s',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                    onClick={() => handleDeleteService(servicio.id)}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.color = theme.palette.error.dark;
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.color = theme.palette.error.main;
                                    }}
                                  >
                                    <Delete style={{ fontSize: '1.125rem' }} />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span
                        style={{
                          fontSize: '0.875rem',
                          color: theme.palette.text.secondary,
                        }}
                      >
                        Este vehículo no tiene servicios registrados.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.75rem',
              padding: '1rem 1.5rem',
              borderTop: `1px solid ${theme.palette.divider}`,
              backgroundColor: theme.palette.background.default,
              borderRadius: '0 0 12px 12px',
            }}
          >
            {isEditing ? (
              <>
                <button
                  onClick={handleCancel}
                  style={{
                    padding: '0.5rem 1.5rem',
                    borderRadius: '6px',
                    fontWeight: 500,
                    fontSize: '0.875rem',
                    border: `1px solid ${theme.palette.divider}`,
                    cursor: 'pointer',
                    backgroundColor: 'transparent',
                    color: theme.palette.text.primary,
                    transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.palette.action.hover;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={updateBusMutation.isPending}
                  style={{
                    padding: '0.5rem 1.5rem',
                    borderRadius: '6px',
                    fontWeight: 500,
                    fontSize: '0.875rem',
                    border: 'none',
                    cursor: updateBusMutation.isPending ? 'not-allowed' : 'pointer',
                    backgroundColor: theme.palette.primary.main,
                    color: '#fff',
                    opacity: updateBusMutation.isPending ? 0.5 : 1,
                    transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    if (!updateBusMutation.isPending) {
                      e.currentTarget.style.backgroundColor = theme.palette.primary.dark;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!updateBusMutation.isPending) {
                      e.currentTarget.style.backgroundColor = theme.palette.primary.main;
                    }
                  }}
                >
                  {updateBusMutation.isPending ? "Guardando..." : "Guardar Cambios"}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleClose}
                  style={{
                    padding: '0.5rem 1.5rem',
                    borderRadius: '6px',
                    fontWeight: 500,
                    fontSize: '0.875rem',
                    border: `1px solid ${theme.palette.divider}`,
                    cursor: 'pointer',
                    backgroundColor: 'transparent',
                    color: theme.palette.text.primary,
                    transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.palette.action.hover;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  Cerrar
                </button>
                {canManageServices && <button
                  onClick={() => setServiceDialogOpen(true)}
                  style={{
                    padding: '0.5rem 1.5rem',
                    borderRadius: '6px',
                    fontWeight: 500,
                    fontSize: '0.875rem',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: theme.palette.primary.main,
                    color: '#fff',
                    transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.palette.primary.dark;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = theme.palette.primary.main;
                  }}
                >
                  Asignar Servicio
                </button>}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Snackbar personalizado */}
      {snackbarOpen && (
        <div
          style={{
            position: 'fixed',
            top: '1rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 99999,
            padding: '0.75rem 1.5rem',
            borderRadius: '8px',
            boxShadow: theme.shadows[6],
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            minWidth: '300px',
            justifyContent: 'center',
            backgroundColor: snackbarSeverity === 'success'
              ? theme.palette.success.light
              : theme.palette.error.light,
            color: snackbarSeverity === 'success'
              ? theme.palette.success.dark
              : theme.palette.error.dark,
            border: `1px solid ${snackbarSeverity === 'success'
              ? theme.palette.success.main
              : theme.palette.error.main}`,
          }}
        >
          <span>{snackbarMessage}</span>
          <button
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '1.25rem',
              color: 'inherit',
              padding: '0 0.25rem',
            }}
            onClick={handleSnackbarClose}
          >
            ✕
          </button>
        </div>
      )}

      <AddServiceModal
        open={serviceDialogOpen && canManageServices}
        onClose={() => setServiceDialogOpen(false)}
        selectedBus={selectedBus!}
      />
    </>
  );
};