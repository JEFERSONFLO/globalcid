import { useTheme } from "@mui/material";
import type { ClientResponse } from "../../interfaces/client.interface";

interface EditClientProps {
  setShowModal: React.Dispatch<React.SetStateAction<boolean>>;
  editingClient: ClientResponse;
  setEditingClient: React.Dispatch<React.SetStateAction<ClientResponse | null>>;
  handleUpdateClient: () => void;
}
const EditClient = ({
  setShowModal,
  editingClient,
  setEditingClient,
  handleUpdateClient,
}: EditClientProps) => {
  const theme = useTheme();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div
        className="w-full max-w-md rounded-xl p-6"
        style={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        }}
      >
        <h2 className="text-xl font-bold mb-6">Editar Cliente</h2>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nombres</label>
              <input
                type="text"
                value={editingClient.firstName}
                onChange={(e) =>
                  setEditingClient({
                    ...editingClient,
                    firstName: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-lg"
                style={{
                  backgroundColor: theme.palette.background.default,
                  color: theme.palette.text.primary,
                  border: `1px solid ${theme.palette.divider}`,
                }}
              />{" "}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Apellidos
              </label>
              <input
                type="text"
                value={editingClient.lastName}
                onChange={(e) =>
                  setEditingClient({
                    ...editingClient,
                    lastName: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-lg"
                style={{
                  backgroundColor: theme.palette.background.default,
                  color: theme.palette.text.primary,
                  border: `1px solid ${theme.palette.divider}`,
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email *</label>
              <input
                type="email"
                value={editingClient.email}
                onChange={(e) =>
                  setEditingClient({ ...editingClient, email: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg"
                style={{
                  backgroundColor: theme.palette.background.default,
                  color: theme.palette.text.primary,
                  border: `1px solid ${theme.palette.divider}`,
                }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Teléfono *
              </label>
              <input
                type="tel"
                value={editingClient.phone}
                onChange={(e) =>
                  setEditingClient({ ...editingClient, phone: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg"
                style={{
                  backgroundColor: theme.palette.background.default,
                  color: theme.palette.text.primary,
                  border: `1px solid ${theme.palette.divider}`,
                }}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Documento de Identidad ({editingClient.documentType})
            </label>
            <input
              type="tel"
              value={editingClient.documentNumber}
              onChange={(e) =>
                setEditingClient({
                  ...editingClient,
                  documentNumber: e.target.value,
                })
              }
              className="w-full px-3 py-2 rounded-lg"
              style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                border: `1px solid ${theme.palette.divider}`,
              }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Dirección</label>
            <textarea
              value={editingClient.address}
              onChange={(e) =>
                setEditingClient({ ...editingClient, address: e.target.value })
              }
              rows={2}
              className="w-full px-3 py-2 rounded-lg"
              style={{
                backgroundColor: theme.palette.background.default,
                color: theme.palette.text.primary,
                border: `1px solid ${theme.palette.divider}`,
              }}
            />
          </div>

          {/*  <div>
                    <label className="block text-sm font-medium mb-2">Estado</label>
                    <select
                        value={editingClient ? editingClient.status : newClient.status}
                        onChange={(e) => editingClient
                            ? setEditingClient({ ...editingClient, status: e.target.value })
                            : setNewClient({ ...newClient, status: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg"
                        style={{
                            backgroundColor: theme.palette.background.default,
                            color: theme.palette.text.primary,
                            border: `1px solid ${theme.palette.divider}`
                        }}
                    >
                        <option value="activo">Activo</option>
                        <option value="inactivo">Inactivo</option>
                    </select>
                </div> */}
        </div>

        <div className="flex justify-end gap-3 mt-8">
          <button
            onClick={() => setShowModal(false)}
            className="px-4 py-2 rounded-lg font-medium"
            style={{
              backgroundColor: theme.palette.action.hover,
              color: theme.palette.text.primary,
            }}
          >
            Cancelar
          </button>
          <button
            onClick={handleUpdateClient}
            className="px-4 py-2 rounded-lg font-medium"
            style={{
              backgroundColor: theme.palette.primary.main,
              color: "white",
            }}
          >
            Actualizar
          </button>
        </div>
      </div>
    </div>
  );
};
export default EditClient;
