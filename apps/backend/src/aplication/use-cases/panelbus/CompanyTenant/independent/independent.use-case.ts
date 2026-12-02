import { Injectable } from '@nestjs/common';
import { IndependentReservationDto } from 'src/aplication/dtos/CompanyTenant/independent/independent.use-case';
import { PrismaIndependentRepository } from 'src/infrastructure/persistence/prisma/panelbus/company-tenant/independent/independent.repository';
@Injectable()
export class IndependentUseCase {
  constructor(private readonly independentRepository: PrismaIndependentRepository) {}

  async reservationcompanyIndependent(
    accountId: string,
    data: IndependentReservationDto,
    idempotencyKey?: string,
  ) {
    return this.independentRepository.reservationcompany(accountId, data, idempotencyKey);
  }
}
