import { Injectable, UnauthorizedException } from '@nestjs/common';

import {
  CreditPlanDTO,
  OfferDTO,
  PackagesResponse,
} from 'src/aplication/interfaces/app/payments/payments.interface';
import { PaymentscreditsRepository } from 'src/domain/repositories/app/payments/Paymentscredits.repository';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaPaymentscreditsRepository
  implements PaymentscreditsRepository {


  async findAll(query: any): Promise<any> {
    return prisma.payment.findMany({
      where: query,
    });
  }
  async createPackage(accountId: string, data: CreditPlanDTO): Promise<any> {
    const account = await prisma.account.findUnique({
      where: { id: accountId },
      select: { id: true },
    });

    if (!account) {
      throw new UnauthorizedException('Account not found');
    }

    const create = await prisma.creditPlan.create({
      data: {
        ...data,
        createdById: account.id,
      },
    });
    return create;
  }

  async createPackageOffer(
    accountId: string,
    offerDto: OfferDTO,
  ): Promise<any> {
    const account = await prisma.account.findUnique({
      where: { id: accountId },
      select: { id: true },
    });

    if (!account) {
      throw new UnauthorizedException('Account not found');
    }

    const create = await prisma.offer.create({
      data: {
        ...offerDto,
        createdById: account.id,
      },
    });
    return create;
  }

  async listPackages(hasOffer?: boolean): Promise<any[]> {
    const now = new Date();

    const packages = await prisma.creditPlan.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        description: true,
        credits: true,
        price: true,
        offers: {
          where: {
            validFrom: { lte: now },
            validTo: { gte: now },
          },
          select: {
            id: true,
            title: true,
            description: true,
            bonusCredits: true,
            discountPct: true,
            validFrom: true,
            validTo: true,
          },
        },
      },
    });

    return packages
      .map(pkg => {
        const basePrice = Number(pkg.price);
        const baseCredits = pkg.credits;

        // como es 1–1, si existe viene en posición 0
        const activeOffer = pkg.offers.length ? pkg.offers[0] : null;

        let finalPrice = basePrice;
        let finalCredits = baseCredits;
        let offerType: "bonus" | "discount" | "mixed" | null = null;

        if (activeOffer) {
          const hasDiscount = activeOffer.discountPct > 0;
          const hasBonus = activeOffer.bonusCredits > 0;

          if (hasDiscount) {
            finalPrice = +(
              basePrice * (1 - activeOffer.discountPct / 100)
            ).toFixed(2);
          }

          if (hasBonus) {
            finalCredits += activeOffer.bonusCredits;
          }

          if (hasDiscount && hasBonus) offerType = "mixed";
          else if (hasDiscount) offerType = "discount";
          else if (hasBonus) offerType = "bonus";
        }

        return {
          id: pkg.id,
          name: pkg.name,
          description: pkg.description,
          baseCredits,
          basePrice,
          finalCredits,
          finalPrice,
          hasOffer: !!activeOffer,
          offerType,
          activeOffer,
        };
      })
      .filter(pkg => {
        if (hasOffer === undefined) return true;
        return hasOffer ? pkg.hasOffer : !pkg.hasOffer;
      });
  }




}
