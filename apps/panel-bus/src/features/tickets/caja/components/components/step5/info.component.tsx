import { IdCard, Key, User, Phone, MapPin } from "lucide-react";
import type { Recipient } from "../../../interface/post.interface";


interface InfoStepseisProps {
  theme: any;
  destinatario: Recipient;
  setDestinatario: (campo: keyof Recipient, valor: string) => void;
}

const InfoStepseis = ({
  theme,
  destinatario,
  setDestinatario,
}: InfoStepseisProps) => {
  return (
    <div
      className="mb-6 p-4 rounded-lg border"
      style={{
        borderColor: theme.palette.divider,
        backgroundColor: theme.palette.background.default,
      }}
    >
      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
        <User size={20} />
        Información del Destinatario
      </h3>
      <p
        className="text-sm mb-4"
        style={{ color: theme.palette.text.secondary }}
      >
        Esta información aplica para todas las encomiendas de este envío
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">
            <User size={14} className="inline mr-1" />
            Nombre completo *
          </label>
          <input
            type="text"
            value={destinatario.fullName}
            onChange={(e) => setDestinatario("fullName", e.target.value)}
            placeholder="Ej: Juan Pérez"
            className="w-full px-3 py-2 rounded-lg"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
              border: `1px solid ${theme.palette.divider}`,
            }}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            <IdCard size={14} className="inline mr-1" />
            DNI / Documento *
          </label>
          <input
            type="text"
            value={destinatario.identificationDocument}
            onChange={(e) => setDestinatario("identificationDocument", e.target.value)}
            placeholder="Ej: 12345678"
            className="w-full px-3 py-2 rounded-lg"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
              border: `1px solid ${theme.palette.divider}`,
            }}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            <Phone size={14} className="inline mr-1" />
            Teléfono *
          </label>
          <input
            type="text"
            value={destinatario.phoneNumber}
            onChange={(e) => setDestinatario("phoneNumber", e.target.value)}
            placeholder="Ej: 987654321"
            className="w-full px-3 py-2 rounded-lg"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
              border: `1px solid ${theme.palette.divider}`,
            }}
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">
            <MapPin size={14} className="inline mr-1" />
            Dirección *
          </label>
          <input
            type="text"
            value={destinatario.address}
            onChange={(e) => setDestinatario("address", e.target.value)}
            placeholder="Ej: Av. Siempre Viva 123"
            className="w-full px-3 py-2 rounded-lg"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
              border: `1px solid ${theme.palette.divider}`,
            }}
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">
            <Key size={14} className="inline mr-1" />
            Palabra Secreta *
          </label>
          <input
            type="text"
            value={destinatario.secretWord}
            onChange={(e) => setDestinatario("secretWord", e.target.value)}
            placeholder="Ej: Segura123"
            className="w-full px-3 py-2 rounded-lg"
            style={{
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
              border: `1px solid ${theme.palette.divider}`,
            }}
            required
          />
          <p
            className="text-xs mt-1"
            style={{ color: theme.palette.text.secondary }}
          >
            El destinatario debe dar esta palabra para recibir la(s)
            encomienda(s)
          </p>
        </div>
      </div>
    </div>
  );
};

export default InfoStepseis;