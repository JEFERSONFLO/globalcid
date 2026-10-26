import {
  UnauthorizedException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ProviderType } from 'generated/prisma/client';
import { CreateCompanyPaymentGatewayDto } from 'src/aplication/dtos/panelbus/company-payment-gateway/company-payment-gateway.dto';
import { CryptoService } from 'src/infrastructure/services/Crypto/crypto.service';
import { prisma } from 'src/lib/prisma';
import { AccountCompany } from 'src/utils/admin-utils';

@Injectable()
export class PrismaCompanyPaymentGatewayRepository {
  constructor(private readonly crypto: CryptoService) { }

  async create(adminId: string, data: CreateCompanyPaymentGatewayDto) {
    const account = AccountCompany(adminId);
    const companyId = (await account).company.id;
    const encryptedSecret = this.crypto.encrypt(data.secretKey);

    return prisma.companyPaymentGateway.create({
      data: {
        companyId: companyId,
        provider: data.provider,
        publicKey: data.publicKey,
        secretKey: encryptedSecret,
        metadata: data.metadata,
      },
    });
  }

  async findByCompany(adminId: string, provider?: ProviderType) {
    const account = AccountCompany(adminId);
    const companyId = (await account).company.id;

    const gateway = await prisma.companyPaymentGateway.findFirst({
      where: { companyId, provider },
    });

    if (!gateway) return null;

    return {
      ...gateway,
      secretKey: '***************************************************',
    };
  }
}
