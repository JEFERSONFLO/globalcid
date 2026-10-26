import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";
import * as crypto from 'crypto';
import { Payment, Preference } from "mercadopago";
import * as qs from 'qs';
import {PrismaOauthMercadoPagoRepository } from "src/infrastructure/persistence/prisma/app/Oauth/oauth.mercado.pago.repository";
import { AccountCompany } from "src/utils/admin-utils";
@Injectable()
export class OauthMercadoPagoUseCase {
  private readonly client!: Preference;
  private readonly payoutClient!: Payment;
  constructor(
    private readonly oauthMercadoPagoRepository: PrismaOauthMercadoPagoRepository,
    private readonly configService: ConfigService,

  ) { }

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
    const credentials = await this.oauthMercadoPagoRepository.getPaymentGateway("CONNECT_ACCOUNT")
    console.log("client id de la cuenta principal", credentials)
    const admin = await AccountCompany(accountId);
    const companyId = admin.company.id


    const clientId = 3069241278519619
    console.log("client id de la cuenta principal", clientId)
    const redirectUri = this.configService.get<string>('MTP_REDIRECT_URI_COMPANY');

    const codeVerifier = this.generateCodeVerifier();
    const codeChallenge = this.generateCodeChallenge(codeVerifier);
    const state = companyId;
    await this.oauthMercadoPagoRepository.saveCodeVerifier(companyId!, codeVerifier);
    return `https://auth.mercadopago.com.pe/authorization?response_type=code&client_id=${clientId}&platform_id=mp&redirect_uri=${redirectUri}&code_challenge=${codeChallenge}&code_challenge_method=S256&state=AUTORIZACIONCLIENTE&state=${state}`;
  }






  async handleCallback(code: string, state: string) {
    const codeVerifier = await this.oauthMercadoPagoRepository.getCodeVerifier(state);
    console.log('Code verifier:', codeVerifier);
    if (!codeVerifier) {

      throw new Error(
        'No se generó code_verifier o se perdió, inicia el flujo de autorización nuevamente.'
      );
    }
    console.log('--- MercadoPago Callback ---');
    console.log('ID del usuario (state):', state);
    console.log('Código recibido (code):', code);
    console.log('Code verifier:', codeVerifier);
    const credentials = await this.oauthMercadoPagoRepository.getPaymentGateway("CONNECT_ACCOUNT")
    const clientId = 3069241278519619
    const clientSecret = "d3bzD7qP2ygJK255NTiaWUGFTKxJWFlZ"
    const redirectUri = this.configService.get<string>('MTP_REDIRECT_URI_COMPANY');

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
      await this.oauthMercadoPagoRepository.upsertDriverMPAccount(state, resp.data);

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