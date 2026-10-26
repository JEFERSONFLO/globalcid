import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as qs from 'qs';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { PrismaMercadoPagoRepository } from 'src/infrastructure/persistence/prisma/app/payments/mercadoPago.repository';
import { accountValidPrifleDriver } from 'src/utils/admin-utils';
import MercadoPagoConfig, { Payment, Preference } from 'mercadopago';

@Injectable()
export class MecadoPagoUseCase {
    private codeVerifier: string | null = null;
    private readonly client!: Preference;
    private readonly payoutClient!: Payment;

    constructor(
        private readonly prismaMercadoPagoRepository: PrismaMercadoPagoRepository,
        private readonly configService: ConfigService,
    ) {
        /*  const accessToken = this.configService.get<string>(
             'MP_ACCESS_TOKEN',
         );
         if (!accessToken) {
             throw new Error('MP_ACCESS_TOKEN not configured');
         }
         const mpClient = new MercadoPagoConfig({ accessToken });
         this.client = new Preference(mpClient);
         this.payoutClient = new Payment(mpClient); */

    }




    async payDriver(driverId: string, credits: number) {
        // 1️⃣ Obtener cuenta MercadoPago del driver
        const driverMPAccount = await this.prismaMercadoPagoRepository.getDriverMPAccount(driverId);
        if (!driverMPAccount) throw new Error('El driver no tiene cuenta de MercadoPago conectada');

        // 2️⃣ Convertir créditos a monto real
        const conversionRate = 1; // 1 crédito = 1 sol
        const amountToPay = credits * conversionRate;

        console.log('=== Cuenta MercadoPago del Driver ===', driverMPAccount);

        // 3️⃣ Definir email del payer según sandbox/live
        const payerEmail = 'test_user_1329147763076594898@testuser.com';

        // 4️⃣ Crear payload del pago - SIN collector_id
        const paymentPayload = {
            transaction_amount: amountToPay,
            description: `Pago de ${credits} créditos al conductor ${driverId}`,
            payment_method_id: 'account_money', // ⚠️ Cambiar a 'account_money' para saldo MP
            payer: {
                email: payerEmail
            },
            application_fee: 2, // comisión de la plataforma (en la misma moneda)
        };

        console.log('=== Payload de pago Marketplace ===', paymentPayload);

        try {
            // 5️⃣ IMPORTANTE: Usar el access token DEL DRIVER, no de la plataforma
            const driverAccessToken = driverMPAccount.accessToken;

            const mpClient = new MercadoPagoConfig({
                accessToken: driverAccessToken // ⚠️ Token del driver
            });
            const paymentClient = new Payment(mpClient);

            // 6️⃣ Ejecutar el pago
            const response = await paymentClient.create({ body: paymentPayload });

            console.log('=== Respuesta de MercadoPago ===', response);
            return response;
        } catch (error: any) {
            console.error('=== Error al realizar pago al driver ===', error.response?.data || error.message);
            throw new Error('No se pudo completar el pago al driver');
        }
    }






    async getLoginUrl(): Promise<string> {
        const credentials = await this.prismaMercadoPagoRepository.getPaymentGateway("CONNECT_ACCOUNT")
        /* const clientId = this.configService.get<string>('MTP_CLIENT_ID_DRIVER'); */
        const clientId = credentials?.mpClientIdProd
        const redirectUri = this.configService.get<string>('MTP_REDIRECT_URI_DRIVER');
        this.codeVerifier = this.generateCodeVerifier();
        const codeChallenge = this.generateCodeChallenge(this.codeVerifier);
        return `https://auth.mercadopago.com.pe/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&code_challenge=${codeChallenge}&code_challenge_method=S256`;
    }



    private generateCodeVerifier(): string {
        return crypto.randomBytes(64).toString('base64url');
    }

    private generateCodeChallenge(codeVerifier: string): string {
        const hash = crypto.createHash('sha256').update(codeVerifier).digest();
        return hash
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');
    }

    async getAuthorizationUrl(accountId: string): Promise<string> {
        const credentials = await this.prismaMercadoPagoRepository.getPaymentGateway("CONNECT_ACCOUNT")
        const driver = accountValidPrifleDriver(accountId)
        const driverId = (await driver).users[0].driverProfile?.id
        /* const clientId = this.configService.get<string>('MTP_CLIENT_ID_DRIVER'); */
        const clientId = credentials?.mpClientIdProd
        const redirectUri = this.configService.get<string>('MTP_REDIRECT_URI_DRIVER');

        const codeVerifier = this.generateCodeVerifier();
        const codeChallenge = this.generateCodeChallenge(codeVerifier);
        const state = driverId;
        await this.prismaMercadoPagoRepository.saveCodeVerifier(driverId!, codeVerifier);
        return `https://auth.mercadopago.com.pe/authorization?response_type=code&client_id=${clientId}&platform_id=mp&redirect_uri=${redirectUri}&code_challenge=${codeChallenge}&code_challenge_method=S256&state=AUTORIZACIONCLIENTE&state=${state}`;
    }

    async handleCallback(code: string, state: string) {
        const codeVerifier = await this.prismaMercadoPagoRepository.getCodeVerifier(state);
        if (!codeVerifier) {
            throw new Error(
                'No se generó code_verifier o se perdió, inicia el flujo de autorización nuevamente.'
            );
        }
        console.log('--- MercadoPago Callback ---');
        console.log('ID del usuario (state):', state);
        console.log('Código recibido (code):', code);
        console.log('Code verifier:', codeVerifier);
        const credentials = await this.prismaMercadoPagoRepository.getPaymentGateway("CONNECT_ACCOUNT")
        const clientId = credentials?.mpClientIdProd
        const clientSecret = credentials?.mpClientSecretProd
        /*  const clientId = this.configService.get<string>('MTP_CLIENT_ID_DRIVER'); // Reemplaza con tu env
         const clientSecret = this.configService.get<string>('MTP_CLIENT_SECRET_DRIVER'); */
        const redirectUri = this.configService.get<string>('MTP_REDIRECT_URI_DRIVER');

        const data = qs.stringify({
            client_id: clientId,
            client_secret: clientSecret,
            grant_type: 'authorization_code',
            code,
            redirect_uri: redirectUri,
            code_verifier: codeVerifier,
        });

        try {
            console.log('Enviando request a MercadoPago...');
            const resp = await axios.post(
                'https://api.mercadopago.com/oauth/token',
                data,
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            );

            console.log('Respuesta de MercadoPago:', resp.data);

            // Guardar o actualizar la cuenta en tu base
            await this.prismaMercadoPagoRepository.upsertDriverMPAccount(state, resp.data);

            const { access_token, refresh_token, user_id } = resp.data;
            console.log('Tokens obtenidos:', { access_token, refresh_token, user_id });

            return resp.data;
        } catch (error: any) {
            console.error('Error al intercambiar code por token en MercadoPago:');
            console.error('Status:', error.response?.status);
            console.error('Data:', error.response?.data);
            console.error('Mensaje:', error.message);
            throw error;
        }
    }





}
