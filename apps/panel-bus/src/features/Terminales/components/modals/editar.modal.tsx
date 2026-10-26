import { useTheme } from "@mui/material";
import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Terminal, UpdateTerminalDTO } from "../../interfaces/Terminal.interface";

interface ModalEditarTerminalProps {
  open: boolean;
  terminal: Terminal | null;
  onClose: () => void;
  onSave: (id: string, data: UpdateTerminalDTO) => void;
  isSaving: boolean;
  error: string;
}

const ModalEditarTerminal = ({ open, terminal, onClose, onSave, isSaving, error }: ModalEditarTerminalProps) => {
  const theme = useTheme();
  const [formData, setFormData] = useState({ name: "", city: "", address: "", phone: "" });
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (terminal && open) {
      setFormData({
        name: terminal.name ?? "",
        city: terminal.city ?? "",
        address: terminal.address ?? "",
        phone: terminal.phone ?? "",
      });
      setLocalError("");
    }
  }, [terminal, open]);

  const handleSubmit = () => {
    if (!terminal) return;
    if (!formData.name.trim()) {
      setLocalError("El nombre es obligatorio");
      return;
    }
    onSave(terminal.id, {
      name: formData.name.trim(),
      city: formData.city.trim(),
      address: formData.address.trim(),
      phone: formData.phone.trim(),
    });
  };

  if (!open || !terminal) return null;

  const fields = [
    { key: "name", label: "Nombre *", placeholder: "Terminal Terrestre" },
    { key: "city", label: "Ciudad", placeholder: "Lima" },
    { key: "address", label: "Dirección", placeholder: "Av. Central 123" },
    { key: "phone", label: "Teléfono", placeholder: "987654321" },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto">
      <div
        className="w-full max-w-2xl rounded-xl p-6 max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: theme.palette.background.paper, color: theme.palette.text.primary }}
      >
        <h2 className="text-xl font-bold mb-6">Editar Terminal</h2>
        {(error || localError) && (
          <div className="mb-4 p-3 rounded-lg flex items-center gap-2" style={{ backgroundColor: theme.palette.error.main + "20", color: theme.palette.error.main }}>
            <AlertCircle size={18} />
            <span>{error || localError}</span>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fields.map((field) => (
            <div key={field.key}>
              <label className="block text-sm font-medium mb-2">{field.label}</label>
              <input
                type="text"
                value={formData[field.key]}
                onChange={(e) => {
                  setFormData((current) => ({ ...current, [field.key]: e.target.value }));
                  setLocalError("");
                }}
                placeholder={field.placeholder}
                disabled={isSaving}
                className="w-full px-3 py-2 rounded-lg"
                style={{ backgroundColor: theme.palette.background.default, color: theme.palette.text.primary, border: `1px solid ${theme.palette.divider}` }}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-3 mt-8">
          <button onClick={onClose} disabled={isSaving} className="px-4 py-2 rounded-lg font-medium disabled:opacity-50" style={{ backgroundColor: theme.palette.action.hover, color: theme.palette.text.primary }}>Cancelar</button>
          <button onClick={handleSubmit} disabled={isSaving} className="px-4 py-2 rounded-lg font-medium text-white flex items-center gap-2 disabled:opacity-50" style={{ backgroundColor: theme.palette.primary.main }}>
            {isSaving ? <><Loader2 size={18} className="animate-spin" />Guardando...</> : "Actualizar Terminal"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalEditarTerminal;
