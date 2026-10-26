// src/aplication/use-cases/auth/google-login.use-case.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { GoogleUser } from 'src/aplication/interfaces/auth.interface';
import { PrismaGoogleRepository } from 'src/infrastructure/persistence/prisma/app/auth/google-login.repository';
import { GoogleAuthService } from 'src/infrastructure/services/auth/google-auth.service';

@Injectable()
export class GoogleLoginUseCase {
  constructor(
    private readonly googleAuthService: GoogleAuthService,
    private readonly googleRepository: PrismaGoogleRepository,
  ) { }

  async execute(idToken: string, ipAddress: string, userAgent: string) {
    const googleUser: GoogleUser =
      await this.googleAuthService.verifyIdToken(idToken);

    googleUser.email = googleUser.email.trim().toLowerCase();
    const account = await this.googleRepository.findByEmail(googleUser.email);

    if (!account) {
      return await this.googleRepository.createFromGoogle(
        googleUser,
        ipAddress,
        userAgent,
      );
    }

    if (account.status !== 'Active') {
      throw new UnauthorizedException('No se pudo iniciar sesión');
    }

    const identity = account.identities[0];
    if (identity && identity.providerId !== googleUser.sub) {
      throw new UnauthorizedException('La identidad de Google no coincide');
    }

    if (!identity) {
      await this.googleRepository.linkGoogleIdentity(account.id, googleUser.sub);
    }

    return await this.googleRepository.loginExistingUser(
      account,
      ipAddress,
      userAgent,
    );
  }
}
