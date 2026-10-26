
import { Injectable } from '@nestjs/common';
import { Decimal } from '@prisma/client/runtime/client';
import { prisma } from 'src/lib/prisma';

export interface PaymentInput {
    userId: string;
    credits: number;
    amount: number;
    status: 'pending' | 'approved' | 'failed';
    createdAt?: Date;
    planId?: string | null;
    preferenceId: string;
}

@Injectable()
export class PrismaPaymentsRepository {

    async getId(accountId: string) {
        const account = await prisma.user.findFirst({
            where: { id: accountId }
        })
        const paymentId = await prisma.payment.findFirst({
            where: { userId: account?.id }
        })
        return paymentId
    }
    async save(payment: PaymentInput) {
        const user = await prisma.user.findUnique({
            where: { account_id: payment.userId },
        });

        if (!user) {
            throw new Error(`User with id ${payment.userId} not found`);
        }

        return prisma.payment.create({
            data: {
                credits: payment.credits,
                amount: payment.amount,
                status: payment.status,
                createdAt: payment.createdAt ?? new Date(),
                planId: payment.planId ?? null,
                preferenceId: payment.preferenceId,
                userId: user.id,
            },
        });
    }
    async updatePreferenceId(savedPaymentId: string, responseId: string) {
        return await prisma.payment.update({
            where: { id: savedPaymentId },
            data: {
                preferenceId: responseId
            }
        })
    }
    async updateStatus(id: string, status: string) {
        return prisma.payment.update({
            where: { id },
            data: { status },
        });
    }

    async addCredits(id: string, userId: string, credits: number, amout: Decimal) {
        const paymentaValid = await prisma.payment.findUnique({
            where: { id: id }
        })
        if (paymentaValid?.status === 'approved') {
            const creditsUpdate = await prisma.credit.update({
                where: { userId: userId },
                data: {
                    credits: { increment: credits },
                    amount: { increment: amout }
                },
            });
        }
        return { sucess: true }
    }

    async Package(packageId: string): Promise<any> {
        const now = new Date();

        const pkg = await prisma.creditPlan.findUnique({
            where: { id: packageId },
            select: {
                id: true,
                name: true,
                description: true,
                credits: true,
                price: true,
                offers: {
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

        if (!pkg) return null; // Manejar caso de paquete no encontrado

        const basePrice = Number(pkg.price);
        const baseCredits = pkg.credits;

        const activeOffer = pkg.offers.find((offer) => {
            return (
                (!offer.validFrom || new Date(offer.validFrom) <= now) &&
                (!offer.validTo || new Date(offer.validTo) >= now)
            );
        });

        let finalPrice = basePrice;
        let finalCredits = baseCredits;
        let offerType: 'bonus' | 'discount' | 'mixed' | null = null;

        if (activeOffer) {
            const hasDiscount = !!activeOffer.discountPct;
            const hasBonus = !!activeOffer.bonusCredits;

            if (hasDiscount) {
                finalPrice = +(basePrice * (1 - activeOffer.discountPct / 100)).toFixed(
                    2,
                );
            }
            if (hasBonus) {
                finalCredits += activeOffer.bonusCredits;
            }

            if (hasDiscount && hasBonus) {
                offerType = 'mixed';
            } else if (hasDiscount) {
                offerType = 'discount';
            } else if (hasBonus) {
                offerType = 'bonus';
            }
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
            offerId: activeOffer?.id || null,
            offerType,
            activeOffer: activeOffer || null,
        };
    }


}
