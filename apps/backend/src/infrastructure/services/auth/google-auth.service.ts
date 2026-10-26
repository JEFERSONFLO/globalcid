// src/infrastructure/services/google-auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { GoogleUser } from 'src/aplication/interfaces/auth.interface';

@Injectable()
export class GoogleAuthService {
  private client: OAuth2Client;
  private readonly clientId: string;

  constructor(private config: ConfigService) {
    this.clientId = this.config.getOrThrow<string>('GOOGLE_CLIENT_ID');
    this.client = new OAuth2Client(this.clientId);
  }

  async verifyIdToken(idToken: string): Promise<GoogleUser> {
    const ticket = await this.client.verifyIdToken({
      idToken,
      audience: this.clientId,
    });

    const payload = ticket.getPayload();

    if (!payload?.email_verified) {
      throw new UnauthorizedException('Correo no verificado');
    }

    if (!payload.email || !payload.name || !payload.sub) {
      throw new UnauthorizedException('Datos incompletos en token de Google');
    }

    return {
      email: payload.email,
      name: payload.name,
      picture: payload.picture || '',
      sub: payload.sub,
    };
  }
}
