
import {
    Info as InfoIcon,
    Lock as LockIcon
} from '@mui/icons-material';
import type { SideInfoItem } from "../../../../ui/form/ReusableForm";

export const sideInfo: SideInfoItem[] = [
    {
        title: 'Requisitos',
        description: ['Todos los campos son obligatorios para el registro.'],
        icon: <InfoIcon color="primary" sx={{ mr: 1, fontSize: '1rem', verticalAlign: 'middle' }} />
    },
    {
        title: 'Seguridad',
        description: [
            'La contraseña debe contener al menos:',
            '8 caracteres',
            '1 mayúscula',
            '1 minúscula',
            '1 número',
            '1 carácter especial',
        ], icon: <LockIcon color="primary" sx={{ mr: 1, fontSize: '1rem', verticalAlign: 'middle' }} />
    }
];
