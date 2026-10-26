import {
    Button
} from "@mui/material";
import {
    Building,
    Filter
} from "lucide-react";
interface Header {
    theme: any
}
const Header = ({ theme }: Header) => {

    return (
        <header style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "32px",
            flexWrap: "wrap",
            gap: "16px"
        }}>
            <div>
                <h1 style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "32px",
                    fontWeight: "bold",
                    margin: 0,
                    marginBottom: "8px",
                    color: theme.palette.text.primary
                }}>
                    <Building size={28} />
                    Roles por Compañía
                </h1>
                <p style={{
                    margin: 0,
                    color: theme.palette.text.secondary,
                    fontSize: "16px",
                    maxWidth: "600px"
                }}>
                    Administra roles y asigna permisos específicos para cada compañía del sistema
                </p>
            </div>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <Button
                    variant="outlined"
                    startIcon={<Filter size={20} />}
                    onClick={() => { }}
                    sx={{
                        borderColor: theme.palette.divider,
                        color: theme.palette.text.primary,
                    }}
                >
                    Filtros
                </Button>
            </div>
        </header>

    )
}
export default Header