/* // themes/darkTheme.ts
import { createTheme } from '@mui/material/styles';

export const darkTheme = createTheme({
    palette: {
        mode: 'dark',
        primary: {
            main: '#4fc3f7', // azul vibrante, más energético
            light: '#80d6ff',
            dark: '#0093c4',
        },
        secondary: {
            main: '#ff80ab', // rosa más brillante
            light: '#ffb6c1',
            dark: '#c94f72',
        },
        background: {
            default: '#1c1c28', // gris-azulado profundo, no negro puro
            paper: '#272738',   // ligeramente más claro para cards
        },
        text: {
            primary: '#f5f5f5', // casi blanco, pero cálido para no quemar la vista
            secondary: '#cccccc', // gris claro con vida
            disabled: '#888888', // gris tenue para elementos deshabilitados
        },
        info: {
            main: '#64b5f6', // para alertas o highlights
        },
        success: {
            main: '#81c784', // verde vivo, da contraste
        },
        warning: {
            main: '#ffb74d', // naranja vibrante
        },
        error: {
            main: '#e57373', // rojo vivo sin ser chillón
        },
    },
    components: {
        MuiDataGrid: {
            styleOverrides: {
                root: {
                    border: '1px solid #3a3a55',
                    '& .MuiDataGrid-cell': {
                        borderBottom: '1px solid #3a3a55',
                    },
                    '& .MuiDataGrid-columnHeaders': {
                        borderBottom: '1px solid #3a3a55',
                        backgroundColor: '#23233f',
                    },
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none', // eliminar degradados grises
                },
            },
        },
    },
});
 */