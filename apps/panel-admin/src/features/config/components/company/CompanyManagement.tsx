import {
    Business as BusinessIcon,
    CreditCard as CreditCardIcon,
    Edit as EditIcon,
    Email as EmailIcon,
    LocationOn as LocationIcon,
    AttachMoney as MoneyIcon,
    Person as PersonIcon,
    Phone as PhoneIcon,
    Save as SaveIcon,
} from "@mui/icons-material";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    FormControlLabel,
    Grid,
    InputAdornment,
    Paper,
    Snackbar,
    Switch,
    TextField,
    Typography
} from "@mui/material";
import React, { useState } from 'react';
import { useTheme } from '../../../../hooks/useTheme';

// Interfaces para tipos de datos
interface Company {
    id: string;
    name: string;
    legalName: string;
    ruc: string;
    email: string;
    phone: string;
    address: string;
    website: string;
    contactPerson: string;
    contactPhone: string;
    isActive: boolean;
    logo?: string;
    createdAt: Date;
    updatedAt: Date;
}

interface CreditConfig {
    id: string;
    creditValue: number;
    currency: string;
    minPurchase: number;
    isActive: boolean;
    updatedBy: string;
    updatedAt: Date;
}

const CompanyManagement: React.FC = () => {
    const { theme } = useTheme();
    const [activeSection, setActiveSection] = useState<'company' | 'credits'>('company');

    // Estado inicial de la empresa
    const [company, setCompany] = useState<Company>({
        id: '1',
        name: 'Mi Empresa S.A.',
        legalName: 'Mi Empresa Sociedad Anónima',
        ruc: '20100066679',
        email: 'contacto@miempresa.com',
        phone: '+51 987 654 321',
        address: 'Av. Principal 123, Lima, Perú',
        website: 'www.miempresa.com',
        contactPerson: 'Juan Pérez',
        contactPhone: '+51 987 654 321',
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
    });

    // Estado inicial de configuración de créditos
    const [creditConfig, setCreditConfig] = useState<CreditConfig>({
        id: '1',
        creditValue: 1.50,
        currency: 'USD',
        minPurchase: 10,
        isActive: true,
        updatedBy: 'admin',
        updatedAt: new Date('2024-01-01'),
    });

    // Estados para edición
    const [isEditingCompany, setIsEditingCompany] = useState(false);
    const [isEditingCredits, setIsEditingCredits] = useState(false);
    const [companyForm, setCompanyForm] = useState<Company>(company);
    const [creditForm, setCreditForm] = useState<CreditConfig>(creditConfig);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

    const handleSaveCompany = () => {
        try {
            const updatedCompany = {
                ...companyForm,
                updatedAt: new Date(),
            };
            setCompany(updatedCompany);
            setIsEditingCompany(false);
            showSnackbar('Datos de la empresa actualizados exitosamente', 'success');
        } catch (error) {
            showSnackbar('Error al actualizar los datos', 'error');
        }
    };

    const handleSaveCreditConfig = () => {
        try {
            const updatedCreditConfig = {
                ...creditForm,
                updatedAt: new Date(),
                updatedBy: 'admin',
            };
            setCreditConfig(updatedCreditConfig);
            setIsEditingCredits(false);
            showSnackbar('Configuración de créditos actualizada exitosamente', 'success');
        } catch (error) {
            showSnackbar('Error al actualizar la configuración', 'error');
        }
    };

    const handleCancelEdit = () => {
        setCompanyForm(company);
        setCreditForm(creditConfig);
        setIsEditingCompany(false);
        setIsEditingCredits(false);
    };

    const showSnackbar = (message: string, severity: 'success' | 'error') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCompanyFormChange = (field: keyof Company, value: any) => {
        setCompanyForm(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleCreditFormChange = (field: keyof CreditConfig, value: any) => {
        setCreditForm(prev => ({
            ...prev,
            [field]: value
        }));
    };

    return (
        <Box sx={{ p: 3, backgroundColor: theme.palette.background.default, minHeight: '100vh' }}>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <BusinessIcon sx={{ fontSize: 40, color: theme.palette.primary.main, mr: 2 }} />
                    <Box>
                        <Typography variant="h4" component="h1" gutterBottom color={theme.palette.text.primary}>
                            Gestión de Empresa
                        </Typography>
                        <Typography variant="body1" color={theme.palette.text.secondary}>
                            Administra los datos de tu empresa y configuración del sistema
                        </Typography>
                    </Box>
                </Box>
                <Divider />
            </Box>

            {/* Navegación */}
            <Paper sx={{ mb: 4, p: 2 }}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                        variant={activeSection === 'company' ? 'contained' : 'outlined'}
                        startIcon={<BusinessIcon />}
                        onClick={() => setActiveSection('company')}
                        sx={{ flex: 1 }}
                    >
                        Datos de la Empresa
                    </Button>
                    <Button
                        variant={activeSection === 'credits' ? 'contained' : 'outlined'}
                        startIcon={<MoneyIcon />}
                        onClick={() => setActiveSection('credits')}
                        sx={{ flex: 1 }}
                    >
                        Configuración de Créditos
                    </Button>
                </Box>
            </Paper>

            {/* Sección de Datos de la Empresa */}
            {activeSection === 'company' && (
                <Card>
                    <CardContent sx={{ p: 4 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                            <Typography variant="h5" fontWeight={600}>
                                Información de la Empresa
                            </Typography>
                            <Box>
                                {!isEditingCompany ? (
                                    <Button
                                        variant="outlined"
                                        startIcon={<EditIcon />}
                                        onClick={() => setIsEditingCompany(true)}
                                    >
                                        Editar
                                    </Button>
                                ) : (
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        <Button
                                            variant="outlined"
                                            onClick={handleCancelEdit}
                                        >
                                            Cancelar
                                        </Button>
                                        <Button
                                            variant="contained"
                                            startIcon={<SaveIcon />}
                                            onClick={handleSaveCompany}
                                        >
                                            Guardar
                                        </Button>
                                    </Box>
                                )}
                            </Box>
                        </Box>

                        <Grid container spacing={4}>
                            {/* Información Básica */}
                            <Grid >
                                <Typography variant="h6" gutterBottom sx={{ color: theme.palette.primary.main, mb: 3 }}>
                                    Información Básica
                                </Typography>

                                <Grid container spacing={3}>
                                    <Grid >
                                        <TextField
                                            label="Nombre Comercial"
                                            fullWidth
                                            value={isEditingCompany ? companyForm.name : company.name}
                                            onChange={(e) => handleCompanyFormChange('name', e.target.value)}
                                            disabled={!isEditingCompany}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <BusinessIcon color="action" />
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </Grid>
                                    <Grid >
                                        <TextField
                                            label="Razón Social"
                                            fullWidth
                                            value={isEditingCompany ? companyForm.legalName : company.legalName}
                                            onChange={(e) => handleCompanyFormChange('legalName', e.target.value)}
                                            disabled={!isEditingCompany}
                                        />
                                    </Grid>
                                    <Grid >
                                        <TextField
                                            label="RUC"
                                            fullWidth
                                            value={isEditingCompany ? companyForm.ruc : company.ruc}
                                            onChange={(e) => handleCompanyFormChange('ruc', e.target.value)}
                                            disabled={!isEditingCompany}
                                        />
                                    </Grid>
                                    <Grid >
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={isEditingCompany ? companyForm.isActive : company.isActive}
                                                    onChange={(e) => handleCompanyFormChange('isActive', e.target.checked)}
                                                    disabled={!isEditingCompany}
                                                />
                                            }
                                            label="Empresa Activa"
                                        />
                                    </Grid>
                                </Grid>
                            </Grid>

                            {/* Información de Contacto */}
                            <Grid >
                                <Typography variant="h6" gutterBottom sx={{ color: theme.palette.primary.main, mb: 3 }}>
                                    Información de Contacto
                                </Typography>

                                <Grid container spacing={3}>
                                    <Grid >
                                        <TextField
                                            label="Correo Electrónico"
                                            fullWidth
                                            type="email"
                                            value={isEditingCompany ? companyForm.email : company.email}
                                            onChange={(e) => handleCompanyFormChange('email', e.target.value)}
                                            disabled={!isEditingCompany}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <EmailIcon color="action" />
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </Grid>
                                    <Grid >
                                        <TextField
                                            label="Teléfono"
                                            fullWidth
                                            value={isEditingCompany ? companyForm.phone : company.phone}
                                            onChange={(e) => handleCompanyFormChange('phone', e.target.value)}
                                            disabled={!isEditingCompany}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <PhoneIcon color="action" />
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </Grid>
                                    <Grid >
                                        <TextField
                                            label="Sitio Web"
                                            fullWidth
                                            value={isEditingCompany ? companyForm.website : company.website}
                                            onChange={(e) => handleCompanyFormChange('website', e.target.value)}
                                            disabled={!isEditingCompany}
                                        />
                                    </Grid>
                                    <Grid >
                                        <TextField
                                            label="Dirección"
                                            fullWidth
                                            multiline
                                            rows={2}
                                            value={isEditingCompany ? companyForm.address : company.address}
                                            onChange={(e) => handleCompanyFormChange('address', e.target.value)}
                                            disabled={!isEditingCompany}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <LocationIcon color="action" />
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </Grid>
                                </Grid>
                            </Grid>

                            {/* Persona de Contacto */}
                            <Grid >
                                <Typography variant="h6" gutterBottom sx={{ color: theme.palette.primary.main, mb: 3 }}>
                                    Persona de Contacto
                                </Typography>

                                <Grid container spacing={3}>
                                    <Grid >
                                        <TextField
                                            label="Nombre del Contacto"
                                            fullWidth
                                            value={isEditingCompany ? companyForm.contactPerson : company.contactPerson}
                                            onChange={(e) => handleCompanyFormChange('contactPerson', e.target.value)}
                                            disabled={!isEditingCompany}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <PersonIcon color="action" />
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </Grid>
                                    <Grid>
                                        <TextField
                                            label="Teléfono de Contacto"
                                            fullWidth
                                            value={isEditingCompany ? companyForm.contactPhone : company.contactPhone}
                                            onChange={(e) => handleCompanyFormChange('contactPhone', e.target.value)}
                                            disabled={!isEditingCompany}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <PhoneIcon color="action" />
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Grid>

                        {/* Información de Auditoría */}
                        {!isEditingCompany && (
                            <Box sx={{ mt: 4, p: 3, bgcolor: theme.palette.background.paper, borderRadius: 2 }}>
                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                    Información de Auditoría
                                </Typography>
                                <Grid container spacing={2}>
                                    <Grid >
                                        <Typography variant="body2">
                                            <strong>Fecha de Creación:</strong> {company.createdAt.toLocaleDateString()}
                                        </Typography>
                                    </Grid>
                                    <Grid >
                                        <Typography variant="body2">
                                            <strong>Última Actualización:</strong> {company.updatedAt.toLocaleDateString()}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Sección de Configuración de Créditos */}
            {activeSection === 'credits' && (
                <Card>
                    <CardContent sx={{ p: 4 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                            <Box>
                                <Typography variant="h5" fontWeight={600} gutterBottom>
                                    Configuración de Créditos
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Define el valor de los créditos y las reglas de compra
                                </Typography>
                            </Box>
                            <Box>
                                {!isEditingCredits ? (
                                    <Button
                                        variant="outlined"
                                        startIcon={<EditIcon />}
                                        onClick={() => setIsEditingCredits(true)}
                                    >
                                        Editar
                                    </Button>
                                ) : (
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        <Button
                                            variant="outlined"
                                            onClick={handleCancelEdit}
                                        >
                                            Cancelar
                                        </Button>
                                        <Button
                                            variant="contained"
                                            startIcon={<SaveIcon />}
                                            onClick={handleSaveCreditConfig}
                                        >
                                            Guardar
                                        </Button>
                                    </Box>
                                )}
                            </Box>
                        </Box>

                        <Grid container spacing={4}>
                            <Grid >
                                <Grid container spacing={3}>
                                    <Grid >
                                        <TextField
                                            label="Valor por Crédito"
                                            fullWidth
                                            type="number"
                                            value={isEditingCredits ? creditForm.creditValue : creditConfig.creditValue}
                                            onChange={(e) => handleCreditFormChange('creditValue', parseFloat(e.target.value))}
                                            disabled={!isEditingCredits}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <MoneyIcon color="action" />
                                                    </InputAdornment>
                                                ),
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        {creditConfig.currency}
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </Grid>
                                    <Grid >
                                        <TextField
                                            label="Moneda"
                                            fullWidth
                                            select
                                            value={isEditingCredits ? creditForm.currency : creditConfig.currency}
                                            onChange={(e) => handleCreditFormChange('currency', e.target.value)}
                                            disabled={!isEditingCredits}
                                        >
                                            <option value="USD">USD - Dólar Americano</option>
                                            <option value="PEN">PEN - Sol Peruano</option>
                                            <option value="EUR">EUR - Euro</option>
                                        </TextField>
                                    </Grid>
                                    <Grid >
                                        <TextField
                                            label="Compra Mínima"
                                            fullWidth
                                            type="number"
                                            value={isEditingCredits ? creditForm.minPurchase : creditConfig.minPurchase}
                                            onChange={(e) => handleCreditFormChange('minPurchase', parseFloat(e.target.value))}
                                            disabled={!isEditingCredits}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <CreditCardIcon color="action" />
                                                    </InputAdornment>
                                                ),
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        créditos
                                                    </InputAdornment>
                                                ),
                                            }}
                                            helperText="Cantidad mínima de créditos que se pueden comprar en una transacción"
                                        />
                                    </Grid>
                                    <Grid >
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={isEditingCredits ? creditForm.isActive : creditConfig.isActive}
                                                    onChange={(e) => handleCreditFormChange('isActive', e.target.checked)}
                                                    disabled={!isEditingCredits}
                                                />
                                            }
                                            label="Sistema de Créditos Activo"
                                        />
                                    </Grid>
                                </Grid>
                            </Grid>

                            <Grid >
                                <Paper sx={{ p: 3, bgcolor: theme.palette.primary.main, color: 'white' }}>
                                    <Typography variant="h6" gutterBottom>
                                        Resumen Actual
                                    </Typography>
                                    <Box sx={{ mt: 2 }}>
                                        <Typography variant="body2" sx={{ mb: 1 }}>
                                            <strong>Valor por crédito:</strong><br />
                                            {creditConfig.creditValue} {creditConfig.currency}
                                        </Typography>
                                        <Typography variant="body2" sx={{ mb: 1 }}>
                                            <strong>Compra mínima:</strong><br />
                                            {creditConfig.minPurchase} créditos
                                        </Typography>
                                        <Typography variant="body2">
                                            <strong>Estado:</strong><br />
                                            <Chip
                                                label={creditConfig.isActive ? 'Activo' : 'Inactivo'}
                                                size="small"
                                                color={creditConfig.isActive ? 'success' : 'error'}
                                                sx={{ color: 'white', mt: 0.5 }}
                                            />
                                        </Typography>
                                    </Box>
                                </Paper>
                            </Grid>
                        </Grid>

                        {/* Información de Auditoría */}
                        {!isEditingCredits && (
                            <Box sx={{ mt: 4, p: 3, bgcolor: theme.palette.background.paper, borderRadius: 2 }}>
                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                    Información de Auditoría
                                </Typography>
                                <Grid container spacing={2}>
                                    <Grid >
                                        <Typography variant="body2">
                                            <strong>Última Actualización:</strong> {creditConfig.updatedAt.toLocaleDateString()}
                                        </Typography>
                                    </Grid>
                                    <Grid >
                                        <Typography variant="body2">
                                            <strong>Actualizado por:</strong> {creditConfig.updatedBy}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Snackbar para notificaciones */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert
                    severity={snackbar.severity}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default CompanyManagement;