import { Injectable, ServiceUnavailableException } from '@nestjs/common';

import * as crypto from 'crypto';
import { PaymentType } from 'generated/prisma/client';
import { prisma } from 'src/lib/prisma';
import { decryptText } from 'src/utils/crypto.util';

const ALGO = 'aes-256-gcm';
const KEY = crypto.scryptSync(
    process.env.MP_ENCRYPTION_KEY || 'supersecret',
    'salt',
    32,
); // key segura desde env

@Injectable()
export class PrismaMercadoPagoRepository {


    private encrypt(text: string): string {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv(ALGO, KEY, iv);
        const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
        const authTag = cipher.getAuthTag();
        return `${iv.toString('hex')}:${encrypted.toString('hex')}:${authTag.toString('hex')}`;
    }

    private decrypt(encrypted: string): string {
        const [ivHex, encryptedHex, authTagHex] = encrypted.split(':');
        const iv = Buffer.from(ivHex, 'hex');
        const encryptedText = Buffer.from(encryptedHex, 'hex');
        const authTag = Buffer.from(authTagHex, 'hex');

        const decipher = crypto.createDecipheriv(ALGO, KEY, iv);
        decipher.setAuthTag(authTag);
        const decrypted = Buffer.concat([decipher.update(encryptedText), decipher.final()]);
        return decrypted.toString('utf8');
    }

    async getPaymentGateway(type: PaymentType, options?: { requireUnique?: boolean }) {
        try {
            const query = {
                where: { type },
                select: {
                    companyId: true,
                    mpAccessTokenProd: true,
                    mpClientIdProd: true,
                    mpClientSecretProd: true,
                    mpPublicKeyProd: true,
                    mpAccessTokenSandbox: true,
                    mpClientIdSandbox: true,
                    mpClientSecretSandbox: true,
                    mpPublicKeySandbox: true,
                    useSandbox: true,
                }
            };
            const rows = options?.requireUnique
                ? await prisma.paymentGatewayConfig.findMany({ ...query, take: 2 })
                : [await prisma.paymentGatewayConfig.findFirst(query)];

            if (options?.requireUnique && rows.length !== 1) {
                throw new ServiceUnavailableException(
                    rows.length === 0
                        ? `No existe una configuración única de tipo ${type}`
                        : `Existe más de una configuración de tipo ${type}`,
                );
            }
            const credentials = rows[0];

            if (!credentials) {
                console.error(`No se encontró la configuración de tipo ${type}`);
                return null;
            }

            return {
                companyId: credentials.companyId,
                mpAccessTokenProd: credentials.mpAccessTokenProd
                    ? decryptText(credentials.mpAccessTokenProd)
                    : null,

                mpClientIdProd: credentials.mpClientIdProd
                    ? decryptText(credentials.mpClientIdProd)
                    : null,

                mpClientSecretProd: credentials.mpClientSecretProd
                    ? decryptText(credentials.mpClientSecretProd)
                    : null,

                mpPublicKeyProd: credentials.mpPublicKeyProd,

                mpAccessTokenSandbox: credentials.mpAccessTokenSandbox
                    ? decryptText(credentials.mpAccessTokenSandbox)
                    : null,

                mpClientIdSandbox: credentials.mpClientIdSandbox
                    ? decryptText(credentials.mpClientIdSandbox)
                    : null,

                mpClientSecretSandbox: credentials.mpClientSecretSandbox
                    ? decryptText(credentials.mpClientSecretSandbox)
                    : null,

                mpPublicKeySandbox: credentials.mpPublicKeySandbox,
                useSandbox: credentials.useSandbox,
            };

        } catch (error) {
            if (error instanceof ServiceUnavailableException) throw error;
            console.error('Error en getPaymentGateway:', error);

            return null;
        }
    }





    async upsertDriverMPAccount(driverId: string, data: any) {
        const encryptedAccessToken = this.encrypt(data.access_token);
        const encryptedRefreshToken = this.encrypt(data.refresh_token);
        const encryptedPublicKey = this.encrypt(data.public_key);

        return prisma.driverMPAccount.upsert({
            where: { driverId },
            update: {
                collectorId: data.user_id,
                accessToken: encryptedAccessToken,
                refreshToken: encryptedRefreshToken,
                publicKey: encryptedPublicKey,
                tokenType: data.token_type,
                expiresIn: data.expires_in,
                scope: data.scope,
                liveMode: data.live_mode,
                connectedAt: new Date(),
            },
            create: {
                driverId,
                collectorId: data.user_id,
                accessToken: encryptedAccessToken,
                refreshToken: encryptedRefreshToken,
                publicKey: encryptedPublicKey,
                tokenType: data.token_type,
                expiresIn: data.expires_in,
                scope: data.scope,
                liveMode: data.live_mode,
                connectedAt: new Date(),
            },
        });
    }


    // Funciones auxiliares para leer tokens desencriptados
    async getDriverMPAccount(driverId: string) {
        const account = await prisma.driverMPAccount.findUnique({
            where: { driverId },
            select: {
                id: true,
                driverId: true,
                collectorId: true,
                accessToken: true,
                refreshToken: true,
                tokenType: true,
                scope: true,
                publicKey: true,
                liveMode: true
            },
        });

        if (!account) return null;

        return {
            ...account,
            accessToken: this.decrypt(account.accessToken),
            refreshToken: this.decrypt(account.refreshToken),
            publicKey: this.decrypt(account.publicKey),
        };
    }

    async saveCodeVerifier(driverId: string, codeVerifier: string) {
        return prisma.driverMPAccount.upsert({
            where: { driverId },
            update: { codeVerifier },
            create: {
                driverId,
                collectorId: 0, // temporal, reemplaza si quieres valor real
                accessToken: '', // temporal, se actualizará luego
                refreshToken: '', // temporal, se actualizará luego
                tokenType: '', // temporal
                expiresIn: 0, // temporal
                scope: '',
                publicKey: '',
                liveMode: false,
                connectedAt: new Date(),
                codeVerifier,
            },
        });
    }

    // Guardar code_verifier en la cuenta del driver
    async saveCodeVerifiers(driverId: string, codeVerifier: string) {
        return prisma.driverMPAccount.update({
            where: { driverId },
            data: { codeVerifier },
        });
    }

    // Recuperar code_verifier
    async getCodeVerifier(driverId: string): Promise<string | null> {
        const account = await prisma.driverMPAccount.findUnique({
            where: { driverId },
            select: { codeVerifier: true },
        });
        return account?.codeVerifier || null;
    }

    // Borrar code_verifier
    async deleteCodeVerifier(driverId: string) {
        return prisma.driverMPAccount.update({
            where: { driverId },
            data: { codeVerifier: null },
        });
    }



}
