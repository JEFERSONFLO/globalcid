import { Injectable } from "@nestjs/common";
import axios from "axios";

export class MercadoPagoPaymentDTO {
    id!: number; // ID del pago
    status!: string; // approved, pending, etc.
    status_detail!: string; // accredited, in_process, etc.
    date_approved!: string; // fecha de aprobación
    transaction_amount!: number; // monto total de la transacción
    transaction_amount_refunded!: number; // monto devuelto
    net_received_amount!: number; // monto neto recibido
    description!: string; // descripción de la transacción
    external_reference!: string; // referencia externa si existe
    payment_method_id!: string; // método de pago
    installments!: number; // cuotas
    payer_id!: string; // ID del pagador
    payer_email!: string; // email del pagador
    payer_name?: string; // nombre del pagador (si existe)
    fee_amount?: number; // comisión de Mercado Pago
    currency_id!: string; // moneda, por ejemplo PEN
}

@Injectable()
export class MetricasAdminUseCase {
    private tokenAccess = 'APP_USR-3069241278519619-112302-20ca739049f6f29b0f4de5f9ba9594ac-2654669434';

    async obtenerPagosRecibidos(): Promise<MercadoPagoPaymentDTO[]> {
        try {
            // URL básica para traer todos los pagos recibidos
            const url = `https://api.mercadopago.com/v1/payments/search?sort=date_created&criteria=desc&range=date_created&begin_date=2025-10-25T00:00:00Z&end_date=2025-11-25T23:59:59Z&limit=100`;

            const response = await axios.get(url, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.tokenAccess}`
                }
            });

            // Transformar cada pago al DTO
            const payments: MercadoPagoPaymentDTO[] = response.data.results.map((p: any) => ({
                id: p.id,
                status: p.status,
                status_detail: p.status_detail,
                date_approved: p.date_approved,
                transaction_amount: p.transaction_amount,
                transaction_amount_refunded: p.transaction_amount_refunded,
                net_received_amount: p.transaction_details?.net_received_amount || 0,
                description: p.description,
                external_reference: p.external_reference,
                payment_method_id: p.payment_method_id,
                installments: p.installments,
                payer_id: p.payer?.id,
                payer_email: p.payer?.email,
                payer_name: `${p.payer?.first_name || ''} ${p.payer?.last_name || ''}`.trim() || undefined,
                fee_amount: p.fee_details?.reduce((sum: number, f: any) => sum + f.amount, 0) || 0,
                currency_id: p.currency_id
            }));

            return payments;
        } catch (error:any) {
            console.error('Error al obtener pagos:', error.response?.data || error.message);
            throw error;
        }
    }
}
