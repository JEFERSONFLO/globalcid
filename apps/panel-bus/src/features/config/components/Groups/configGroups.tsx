import {
    Business as BusinessIcon,
    CreditCard as CreditCardIcon,
    Receipt as ReceiptIcon
} from "@mui/icons-material";
import { Alert, Button } from "@mui/material";

import ElectronicBilling from "../ElectronicBilling/ElectronicBilling.tsx";
import PaymentGatewayConfig from "../Pasarela/Payment";

export const configGroups = [
    {
        header: "Configuración Principal",
        icon: <BusinessIcon />,
        items: [
            /*             {
                            key: "company",
                            title: "Configuración de Empresa",
                            description:
                                "Datos de contacto, información fiscal y configuración general.",
                            detail: "Mi Empresa S.A.",
                            status: "active",
                            icon: <BusinessIcon fontSize="large" />,
            
                            modalHeader: (
                                <Alert severity="info">
                                    Configura los datos generales de tu empresa.
                                </Alert>
                            ),
            
                            modalActions: [
                                <Button variant="outlined">Cancelar</Button>,
                                <Button variant="contained">Guardar Cambios</Button>,
                            ],
            
                            modalContent: <CompanyManagement />,
                        },
            
                        {
                            key: "profile",
                            title: "Mi Perfil",
                            description:
                                "Información personal, preferencias y configuración de cuenta.",
                            detail: "Usuario activo",
                            status: "active",
                            icon: <PeopleIcon fontSize="large" />,
            
                            modalHeader: (
                                <Alert severity="info">
                                    Administra tu cuenta y preferencias.
                                </Alert>
                            ),
            
                            modalActions: [
                                <Button variant="contained">Actualizar Perfil</Button>,
                            ],
            
                            modalContent: <ProfileManagement />,
                        },
             */
            {
                key: "billing",
                title: "Facturación Electrónica - Nubefact",
                description:
                    "Configuración de certificados digitales, series y conexión con Nubefact.",
                detail: "Por configurar",
                status: "warning",
                icon: <ReceiptIcon fontSize="large" />,

                modalHeader: (
                    <Alert severity="info">
                        Configura tu conexión con Nubefact para emitir comprobantes válidos ante SUNAT.
                    </Alert>
                ),

                // 🔥 AHORA ES UNA FUNCIÓN para recibir ref
                modalActions: (ref: any) => [
                    <Button
                        variant="outlined"
                        onClick={() => ref.current?.handleTestConnection()}
                    >
                        Probar Conexión
                    </Button>,
                    <Button
                        variant="contained"
                        onClick={() => ref.current?.handleSave()}
                    >
                        Guardar Configuración
                    </Button>,
                ],

                // 🔥 IMPORTANTE: el componente debe recibir el ref
                modalContent: <ElectronicBilling />,
            },

            {
                key: "payment",
                title: "Pasarela de Pago",
                description: "Configuración de métodos de pago y procesamiento.",
                detail: "Por configurar",
                status: "warning",
                icon: <CreditCardIcon fontSize="large" />,

                modalHeader: (
                    <Alert severity="warning">
                        Configura tu pasarela de pago para aceptar transacciones.
                    </Alert>
                ),

                modalActions: [
                    <Button variant="text">Probar Conexión</Button>,
                    <Button variant="outlined">Cancelar</Button>,
                    <Button variant="contained" color="success">
                        Guardar
                    </Button>,
                ],

                modalContent: <PaymentGatewayConfig />,
            },
        ],
    },
];
