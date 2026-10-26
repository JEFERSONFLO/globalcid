import { Printer } from "lucide-react";
import type { MyCashiersResponse } from "../interface/caja.interface";

interface HeaderComponentsProps {
  theme: any;
  cashiers: MyCashiersResponse[];
  isLoadingCashiers: boolean;
  selectedCashier: MyCashiersResponse | null;
  setSelectedCashier: (cashier: MyCashiersResponse | null) => void;

  imprimirTicket: () => void;
  mostrarResumen: boolean;
}
const HeaderComponents = ({
  theme,
  cashiers,
  isLoadingCashiers,
  selectedCashier,
  setSelectedCashier,
  imprimirTicket,
  mostrarResumen,
}: HeaderComponentsProps) => {
  return (
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold">Sistema de Venta</h1>
        <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
          Proceso completo de venta de pasajes y encomiendas
        </p>
      </div>
      <div className="flex items-center gap-3">
        {!isLoadingCashiers && cashiers.length > 1 && (
          <div className="relative">
            <select
              value={selectedCashier?.id || ""}
              onChange={(e) => {
                const cashier = cashiers.find((c) => c.id === e.target.value);
                setSelectedCashier(cashier || null);
              }}
              className="appearance-none px-4 py-2 rounded-lg font-medium pr-10 cursor-pointer"
              style={{
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
                border: `1px solid ${theme.palette.divider}`,
              }}
            >
              {cashiers.map((cashier) => (
                <option key={cashier.id} value={cashier.id}>
                  {cashier.name} - {cashier.code}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>
        )}

        {selectedCashier && (
          <div
            className="px-3 py-1 rounded-full text-sm font-medium"
            style={{
              backgroundColor: theme.palette.primary.main + "20",
              color: theme.palette.primary.main,
            }}
          >
            Caja: {selectedCashier.code} - {selectedCashier.name} | Terminal:{" "}
            {selectedCashier.terminal.name}
          </div>
        )}

        <button
          onClick={imprimirTicket}
          disabled={!mostrarResumen}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium disabled:opacity-50"
          style={{
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
          }}
        >
          <Printer size={18} />
          Imprimir Ticket
        </button>
      </div>
    </div>
  );
};
export default HeaderComponents;
