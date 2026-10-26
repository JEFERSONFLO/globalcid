import {
    Box,
    Button,
    FormControl,
    IconButton,
    InputAdornment,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Tooltip,
    Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import TableViewIcon from '@mui/icons-material/TableView';
import CardViewIcon from '@mui/icons-material/ViewModule';
import ExportIcon from '@mui/icons-material/FileDownload';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import ClearIcon from '@mui/icons-material/Clear';

interface Option {
    label: string;
    value: string;
}

interface UserFiltersPanelProps<
    TStatus extends string | null = string | null,
    TRole extends string | null = string | null
> {
    searchText: string;
    setSearchText: (value: string) => void;
    roleFilter: TRole;
    setRoleFilter: (value: TRole) => void;
    statusFilter: TStatus;
    setStatusFilter: (value: TStatus) => void;
    viewMode?: 'table' | 'card';
    setViewMode?: (mode: 'table' | 'card') => void;
    handleExportData?: () => void;
    selectedItems?: any[];
    handleBulkDelete?: () => void;
    handleBulkStatusChange?: (status: string) => void;
    roleOptions?: Option[];
    statusOptions?: Option[];
    showExport?: boolean;
    showViewToggle?: boolean;
    showBulkActions?: boolean;
}

export function ReservationFiltersPanel<
    TStatus extends string | null = string | null,
    TRole extends string | null = string | null
>({
    searchText,
    setSearchText,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    viewMode,
    setViewMode,
    handleExportData,
    selectedItems = [],
    handleBulkDelete,
    handleBulkStatusChange,
    roleOptions = [],
    statusOptions = [],
    showExport = true,
    showViewToggle = true,
    showBulkActions = true,
}: UserFiltersPanelProps<TStatus, TRole>) {
    return (
        <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, alignItems: "center" }}>
                <TextField
                    label="Buscar"
                    variant="outlined"
                    size="small"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon />
                                </InputAdornment>
                            ),
                        },
                    }}
                    sx={{ minWidth: 250 }}
                />

                {roleOptions.length > 0 && (
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel>Rol</InputLabel>
                        <Select
                            value={roleFilter || ''}
                            onChange={(e) => setRoleFilter((e.target.value || null) as TRole)}
                            label="Rol"
                        >
                            <MenuItem value="">Todos</MenuItem>
                            {roleOptions.map((opt) => (
                                <MenuItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                )}

                {statusOptions.length > 0 && (
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel>Estado</InputLabel>
                        <Select
                            value={statusFilter || ''}
                            onChange={(e) => setStatusFilter((e.target.value || null) as TStatus)}
                            label="Estado"
                        >
                            <MenuItem value="">Todos</MenuItem>
                            {statusOptions.map((opt) => (
                                <MenuItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                )}

                {showViewToggle && viewMode && setViewMode && (
                    <ToggleButtonGroup
                        value={viewMode}
                        exclusive
                        onChange={(_, newView) => newView && setViewMode(newView)}
                        size="small"
                    >
                        <ToggleButton value="table" aria-label="vista tabla">
                            <TableViewIcon />
                        </ToggleButton>
                        <ToggleButton value="card" aria-label="vista tarjeta">
                            <CardViewIcon />
                        </ToggleButton>
                    </ToggleButtonGroup>
                )}

                <Box sx={{ flexGrow: 1 }} />

                {showExport && handleExportData && (
                    <Tooltip title="Exportar datos">
                        <IconButton onClick={handleExportData}>
                            <ExportIcon />
                        </IconButton>
                    </Tooltip>
                )}
            </Box>

            {showBulkActions && selectedItems.length > 0 && (
                <Box sx={{ mt: 2, p: 1, bgcolor: 'action.selected', borderRadius: 1 }}>
                    <Typography variant="subtitle2" sx={{ mr: 2, display: 'inline' }}>
                        {selectedItems.length} seleccionados
                    </Typography>
                    {handleBulkDelete && (
                        <Button
                            size="small"
                            startIcon={<DeleteIcon />}
                            onClick={handleBulkDelete}
                        >
                            Eliminar
                        </Button>
                    )}
                    {handleBulkStatusChange && (
                        <>
                            <Button
                                size="small"
                                startIcon={<CheckIcon />}
                                onClick={() => handleBulkStatusChange('active')}
                            >
                                Activar
                            </Button>
                            <Button
                                size="small"
                                startIcon={<ClearIcon />}
                                onClick={() => handleBulkStatusChange('inactive')}
                            >
                                Desactivar
                            </Button>
                        </>
                    )}
                </Box>
            )}
        </Paper>
    );
};
