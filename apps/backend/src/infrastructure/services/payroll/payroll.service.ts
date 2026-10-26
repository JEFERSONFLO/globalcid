// src/payroll/payroll.service.ts
import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { PayoutTransactionDto } from 'src/aplication/dtos/drivers/payroll/dto/create-payout.dto';


@Injectable()
export class PayrollService {
    private readonly logger = new Logger(PayrollService.name);
    private readonly baseUrl = 'https://api.mercadopago.com';
    private readonly accessToken = "APP_USR-8092951107641302-010113-dc8ac1aca1461fb39dee1116caf90b5c-2654669434";

    constructor(private readonly httpService: HttpService) { }

    async sendPayouts(transactions: PayoutTransactionDto[]) {
        const idempotencyKey = uuidv4();
        const body = {
            transactions: transactions.map((t) => ({
                amount: t.amount,
                currency_id: t.currency_id,
                external_id: t.external_id,
                description: t.description,
                receiver: {
                    type: 'email',
                    value: t.receiver.value,
                },
            })),
        };

        try {
            const { data } = await firstValueFrom(
                this.httpService.post(
                    `${this.baseUrl}/v1/payouts`,
                    body,
                    {
                        headers: {
                            Authorization: `Bearer ${this.accessToken}`,
                            'Content-Type': 'application/json',
                            'X-Idempotency-Key': idempotencyKey,
                        },
                    },
                ),
            );

            this.logger.log(`Payout batch enviado: ${data.id}`);
            return data;

        } catch (error) {
            const mpError = error;
            this.logger.error('Error al enviar payouts', mpError ?? error);
            throw new InternalServerErrorException(
                mpError ?? 'Error al procesar pagos',
            );
        }
    }

    async getPayoutStatus(payoutId: string) {
        const { data } = await firstValueFrom(
            this.httpService.get(`${this.baseUrl}/v1/payouts/${payoutId}`, {
                headers: { Authorization: `Bearer ${this.accessToken}` },
            }),
        );
        return data;
    }
}