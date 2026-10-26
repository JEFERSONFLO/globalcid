import {
    Box,
    Stack,
    Typography,
    useMediaQuery,
    useTheme
} from "@mui/material";
import { Lock, ShieldAlert } from "lucide-react";

export default function NoPermission() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    /*     const handleContactAdmin = () => {
            // Integración con sistema de tickets o email
            window.open('mailto:admin@empresa.com?subject=Solicitud de acceso a sección restringida');
        };
     */
    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "80vh",
                py: 4,
                px: 2,
                textAlign: "center",
                backgroundColor: "background.default",
            }}
        >
            {/* Icono principal */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    backgroundColor: theme.palette.mode === 'dark'
                        ? 'rgba(248, 81, 73, 0.1)'
                        : 'rgba(207, 34, 46, 0.1)',
                    color: 'error.main',
                    margin: '0 auto 24px auto',
                    position: 'relative'
                }}
            >
                <Lock size={40} />
                <ShieldAlert
                    size={20}
                    style={{
                        position: 'absolute',
                        top: -4,
                        right: -4,
                        color: theme.palette.warning.main,
                        backgroundColor: theme.palette.background.paper,
                        borderRadius: '50%',
                        padding: 2
                    }}
                />
            </Box>

            {/* Título */}
            <Typography
                variant={isMobile ? "h5" : "h4"}
                component="h1"
                sx={{
                    fontWeight: 600,
                    mb: 2,
                    color: "text.primary"
                }}
            >
                Acceso Restringido
            </Typography>

            {/* Descripción */}
            <Typography
                variant="body1"
                sx={{
                    color: "text.secondary",
                    mb: 3,
                    lineHeight: 1.6,
                    maxWidth: 400
                }}
            >
                No tienes los permisos necesarios para acceder a esta sección del dashboard.
                Si necesitas acceso, solicítalo al administrador del sistema.
            </Typography>

            {/* Información adicional */}
            <Stack
                direction="row"
                spacing={1}
                justifyContent="center"
                sx={{ mb: 4 }}
            >
                <Typography
                    variant="caption"
                    sx={{
                        color: "text.disabled",
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5
                    }}
                >
                    <ShieldAlert size={14} />
                    Sección protegida
                </Typography>
            </Stack>

            {/* Botón único de solicitar acceso */}
            {/*         <Button
                variant="contained"
                startIcon={<Mail size={20} />}
                onClick={handleContactAdmin}
                size="large"
                sx={{
                    py: 1.5,
                    px: 4,
                    fontWeight: 600,
                    backgroundColor: theme.palette.primary.main,
                    '&:hover': {
                        backgroundColor: theme.palette.primary.dark,
                    }
                }}
            >
                Solicitar Acceso
            </Button> */}

            {/* Texto informativo */}
            {/*    <Typography 
        variant="caption" 
        sx={{ 
          color: "text.disabled",
          display: 'block',
          mt: 3,
          lineHeight: 1.4,
          maxWidth: 400
        }}
      >
        El administrador recibirá tu solicitud y evaluará tu acceso a esta sección.
      </Typography> */}
        </Box>
    );
}