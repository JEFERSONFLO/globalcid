import { Box, Typography } from "@mui/material";
import type { User } from "../types/uset.type";


export const UserDialogDetails = ({ user }: { user: User }) => (
    <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(300px, 1fr))" gap={3}>
        <Box>
            <Typography variant="subtitle1" gutterBottom>
                Información Básica
            </Typography>
            <Typography variant="body2">
                <strong>Último acceso:</strong> {new Date(user.lastLogin).toLocaleString()}
            </Typography>
            <Typography variant="body2">
                <strong>Fecha de registro:</strong> {new Date(user.joinDate).toLocaleDateString()}
            </Typography>
            {user.phone && (
                <Typography variant="body2">
                    <strong>Teléfono:</strong> {user.phone}
                </Typography>
            )}
        </Box>
        {user.address && (
            <Box>
                <Typography variant="subtitle1" gutterBottom>Dirección</Typography>
                <Typography variant="body2">{user.address}</Typography>
            </Box>
        )}
        {user.bio && (
            <Box gridColumn="1 / -1">
                <Typography variant="subtitle1" gutterBottom>Biografía</Typography>
                <Typography variant="body2">{user.bio}</Typography>
            </Box>
        )}
    </Box>
);
