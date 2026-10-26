import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication) {
    const config = new DocumentBuilder()
        .setTitle('Sistema de Reservas de Viajes - Backend API')
        .setDescription(
            `Esta es la API Backend para la aplicación de reservas de autos y transporte. 
      El sistema permite a los pasajeros realizar reservas de viajes, gestionar créditos, 
      realizar pagos automatizados mediante Mercado Pago, y coordinar detalles de los viajes con los conductores. 
      Además, incluye funcionalidades para la creación y gestión de cuentas de conductores, 
      puntuación y reputación de usuarios, geolocalización para el punto de recogida, 
      y una billetera digital para la compra de paquetes de viajes. La aplicación soporta tanto 
      la gestión de reservas a corto plazo como la gestión de viajes anticipados, 
      y proporciona un sistema de penalización basado en el puntaje de los pasajeros y conductores.`,
        )
        .addBearerAuth(
            {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                name: 'Authorization',
                in: 'header',
            },
            'access-token',
        )
        .build();
    const document = SwaggerModule.createDocument(app, config, {
        deepScanRoutes: true,
    });

    SwaggerModule.setup('api-docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
            disableSwaggerDefaultModels: true,
            tagsSorter: (a: string, b: string) => {
                const order = [
                    'XXX SN NAME',
                    'Panel - Admin',
                    'Panel - Admin - Auth',
                    'Panel - Admin - User - Auth',
                    'Panel - Admin - Permission - Access',
                    'Panel - Admin - Dashboard',
                    'Panel - Admin - Plans - Bus',
                    'Panel - Admin - Management - System',
                    'Panel - Admin - Payment',
                    'Panel - Admin - Notification',
                    'Panel - Admin - Routes',
                    'Panel - Admin - Package - Credits - Management',
                    'Panel - Admin - Driver - Validate',
                    'Panel - Admin - Driver - X',
                    'Panel - Admin - Users - X',
                    'Panel - Bus',
                    'Panel - Bus - Auth',
                    'Panel - Bus - User - Auth',
                    'Panel - Bus - Buses',
                    'Panel - Bus - Admin - Usuarios',
                    'Panel - Bus - Terminales',
                    'Panel - Bus - Notifications',
                    'Panel - Bus - Drivers - Buses',
                    'Panel - Bus - Layout',
                    'Panel - Bus - Cashier',
                    'Panel - Bus - Assignments - Cashier',
                    'Panel - Bus - Client',
                    'Panel - Bus - Post - Invoice',
                    'Panel - Bus - Payment - GateWay',
                    'Panel - Bus - Permission - Access',
                    'Panel - Bus - Nubefact - Setup - Invoice',
                    'Panel - Bus - NubeFact - Invoice',
                    'Panel - Bus - Management - Vehicle',
                    'Panel - Bus - reservation',
                    'Panel - Bus - Provisor',
                    'Panel - Bus - SN -TYPE',
                    'Panel - Bus - SN TYPE 2',
                    'Panel - Bus - PIf',
                    'Aplication',
                    'Aplication - Auth',
                    'Application - Auth - Recover',
                    'Aplication - User - Auth',
                    'Aplication - Management - Account',
                    'Aplication - Chat - Management',
                    'Aplication - Credits - Management',
                    'Aplication - Devices - Management',
                    'Aplication - Location - Management',
                    'Aplication - Score - User - Auth',
                    'Aplication - Trip - Management',
                    'Aplication - Routes',
                    'Aplication - Vehicles',
                    'Aplication - Payments - Credits',
                    'Aplication - Payments - Subscription - Credits',
                    'Aplication - Driver - Profile - Management - Auth',
                    'Aplication -  Register - Driver',
                    'Aplication -  Register - Driver - Auth - User'
                ];

                return order.indexOf(a) - order.indexOf(b);
            },
           /*  docExpansion: 'none', */
            /* url: '/api-docs-json?ts=' + Date.now(), */
        },
    });
}
