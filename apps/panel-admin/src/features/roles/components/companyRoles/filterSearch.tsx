import {
    IconButton,
    MenuItem,
    Select,
    TextField,
    Tooltip
} from "@mui/material";
import {
    FileText,
    Search
} from "lucide-react";
import type { Companie } from "../../../companies/companyList/services/companies.service";


interface FilterSearchProps {
    theme: any
    searchTerm: string
    setSearchTerm: (param: string) => void
    selectedCompany: string
    setSelectedCompany: (param: string) => void
    companies: Companie[]

}

const FilterSearch = ({
    theme, searchTerm, setSearchTerm, selectedCompany, setSelectedCompany, companies
}: FilterSearchProps) => {
    return (
        <div
            style={{
                background: theme.palette.background.paper,
                padding: "20px",
                borderRadius: "12px",
                marginBottom: "24px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                border: `1px solid ${theme.palette.divider}`,
            }}
        >
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto",
                    gap: "16px",
                    alignItems: "center",
                }}
            >
                <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                    <TextField
                        placeholder="Buscar roles..."
                        variant="outlined"
                        size="small"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <Search
                                    size={20}
                                    style={{
                                        marginRight: 8,
                                        color: theme.palette.text.secondary,
                                    }}
                                />
                            ),
                        }}
                        style={{ minWidth: "300px" }}
                    />

                    <Select
                        value={selectedCompany}
                        onChange={(e) => setSelectedCompany(e.target.value)}
                        size="small"
                        displayEmpty
                        style={{ minWidth: "200px" }}
                    >
                        <MenuItem value="all">Todas las compañías</MenuItem>
                        {companies.map((company) => (
                            <MenuItem key={company.id} value={company.id}>
                                {company.name}
                            </MenuItem>
                        ))}
                    </Select>


                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                    <Tooltip title="Exportar">
                        <IconButton size="small">
                            <FileText size={20} />
                        </IconButton>
                    </Tooltip>
                </div>
            </div>
        </div>

    )
}
export default FilterSearch