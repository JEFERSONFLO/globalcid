import type { ReactNode } from "react";
import type { Terminal } from "../../interfaces/Terminal.interface";
import type { HeaderItems } from "../../../../ui/Tables/DataTable";
import { useTheme } from "@mui/material";
const theme = useTheme();
const data = [
    {
        label: "Nombre",
        key: "name",
        render: (_, row) => (
            <div className="">
                <div className="font-medium">{row.code}</div>
                <div
                    className="text-sm"
                    style={{ color: theme.palette.text.secondary }}
                >
                    ID: {row.id}
                </div>
            </div>
        ),
    },
    {
        label: "Ciudad", key: "city"
    },
    {
        label: "Dirección", key: "address"
    },
    {
        label: "Teléfono", key: "phone"
    },
    {
        label: "Creado", key: "createdAt"
    },
    {
        label: "Acciones", key: "id"
    }
] satisfies Array<{
    label: string;
    key: keyof Terminal | "";
    render?: (value: any, row: any) => ReactNode;
}>;
const headers: HeaderItems[] = data;
export default headers