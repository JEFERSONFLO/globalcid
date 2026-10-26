import {
    Box,
    Divider,
    Typography
} from "@mui/material";

const Header = () => {
    return (
        <Box sx={{ mb: 4 }}>
            <Typography variant="h4" fontWeight={700} gutterBottom>
                Configuración del Sistema
            </Typography>
            <Typography variant="body1" color="text.secondary">
                Administra todos los aspectos de tu plataforma desde un solo lugar.
            </Typography>
            <Divider sx={{ mt: 2 }} />
        </Box>
    )
}

export default Header