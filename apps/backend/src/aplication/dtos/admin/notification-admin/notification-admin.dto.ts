import {
    TyposNotification,
    TyposNotificationCompanyTenant,
} from 'generated/prisma/client';

// DTO para crear
export class CreateNotificationAdminDto {
    title!: string;
    body?: string;
    type!: TyposNotification;
    senderUserId?: string;
    senderDriverId?: string;
    senderAdminId?: string;
    receiverAdminId?: string;
    systemGenerated?: boolean;
}

// DTO de salida (respuesta)
export class NotificationAdminResponseDto {
    id!: string;
    title!: string;
    body?: string;
    type!: TyposNotification;
    isRead!: boolean;
    createdAt!: Date;
    senderUserId?: string;
    senderDriverId?: string;
    senderAdminId?: string;
    receiverAdminId?: string;
    systemGenerated!: boolean;
}

export class CreateNotificationCompanyTenantDto {
    title!: string;
    body?: string;
    type!: TyposNotificationCompanyTenant;
    companyTenantId!: string;
    senderUserId?: string;
    systemGenerated?: boolean;
}
