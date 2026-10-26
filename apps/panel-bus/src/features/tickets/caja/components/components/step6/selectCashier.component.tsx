import type { MyCashiersResponse } from "../../../interface/caja.interface";

interface CashierStepseisProps {
    theme: any;
    selectedCashier: MyCashiersResponse;
    cashiers: MyCashiersResponse[];
}
const CashierStepseis = ({ selectedCashier, theme, cashiers }: CashierStepseisProps) => {
    return (
        <div
            className="mb-4 p-3 rounded-lg"
            style={{ backgroundColor: theme.palette.action.hover }}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Caja:</span>
                    <span className="text-sm">{selectedCashier.name}</span>
                </div>
                <span
                    className="text-xs px-2 py-1 rounded-full"
                    style={{
                        backgroundColor: theme.palette.primary.main + "20",
                        color: theme.palette.primary.main,
                    }}
                >
                    {selectedCashier.code}
                    {cashiers.length === 1 && " (Automática)"}
                </span>
            </div>
        </div>
    )
}
export default CashierStepseis