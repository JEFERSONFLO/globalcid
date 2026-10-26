import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import MercadoPagoConfig, { Payment, PreApproval } from 'mercadopago';
import {
  CreateBusPanelPlanDto,
  UpdateBusPanelPlanDto,
} from 'src/aplication/dtos/admin/bus-subscriptions-panel/bus-panel-plan.dto';
import { Feature } from 'src/aplication/dtos/admin/bus-subscriptions-panel/features.dto';
import { SubscriptionPlanBusesDto } from 'src/aplication/dtos/BusSubscriptionsPanel/SubscriptionPlanBusesDto';

import { PrismaBusSubscriptionsPanelRepository } from 'src/infrastructure/persistence/prisma/BusSubscriptionsPanel/BusSubscriptionsPanel.repository';
@Injectable()
export class BusSubscriptionsPanelUseCase {
  private readonly client: PreApproval;
  private readonly paymentClient: Payment;
  private webhookCache: Record<
    string,
    {
      subscription?: boolean;
      payment?: boolean;
      subscriptionData?: any;
      paymentData?: any;
    }
  > = {};
  constructor(
    private readonly BusSubscriptionsPanelRepository: PrismaBusSubscriptionsPanelRepository,
    private readonly configService: ConfigService,
  ) {
    const accessToken = this.configService.get<string>('TOKEN_ACCESS_SUB');

    if (!accessToken) {
      throw new Error('MP_ACCESS_TOKEN not configured');
    }

    const mpClient = new MercadoPagoConfig({ accessToken });
    this.client = new PreApproval(mpClient);
    this.paymentClient = new Payment(mpClient);
  }

  async findAllPlanBuses() {
    return this.BusSubscriptionsPanelRepository.findAllPlanBuses();
  }

  async findAllFeatures(adminId: string) {
    return this.BusSubscriptionsPanelRepository.findAllFeatures(adminId);
  }
  async createFeatures(adminId: string, features: Feature[]) {
    return this.BusSubscriptionsPanelRepository.createFeatures(
      adminId,
      features,
    );
  }

  async createbuspanelplan(adminId: string, dto: CreateBusPanelPlanDto) {
    return this.BusSubscriptionsPanelRepository.createbuspanelplan(
      adminId,
      dto,
    );
  }

  async createPreapproval(data: SubscriptionPlanBusesDto) {
    // 1. Obtener plan
    const plan =
      await this.BusSubscriptionsPanelRepository.firstSubcriptionPLan(
        data.subscriptionId,
      );
    if (!plan) throw new Error('Plan no encontrado');

    // 2. Crear empresa
    const company =
      await this.BusSubscriptionsPanelRepository.createCompanyTenant(data);

    const validateBillingType =
      await this.BusSubscriptionsPanelRepository.validateComission(
        data.subscriptionId,
      );

    const createUserInitial =
      await this.BusSubscriptionsPanelRepository.createUserInitial(
        company.id,
        data.user_name,
        data.user_email,
      );

    if (validateBillingType.billingType === 'COMMISSION') {
      const paymentCompany =
        await this.BusSubscriptionsPanelRepository.SubscriptionPayment({
          companyTenantId: company.id,
          planId: data.subscriptionId,
          amount: plan.cost,
          billingType: 'COMMISSION',
        });
      await this.BusSubscriptionsPanelRepository.updateSubscriptionPaymentStatus(
        paymentCompany.id,
        {
          status: 'APPROVED',
          approvedAt: new Date().toISOString(),
        },
      );

      // Actualizar la compañía
      await this.BusSubscriptionsPanelRepository.updateCompanyTenant(
        company.id,
        {
          status: 'ACTIVE',
        },
      );
      await this.BusSubscriptionsPanelRepository.updateUserInitial(company.id, {
        isActive: true,
      });
      return { message: 'esta empresa fue creada con comision.' };
    }

    // 3. Crear registro inicial del pago (sin paymentId ni monto)
    const paymentCompany =
      await this.BusSubscriptionsPanelRepository.SubscriptionPayment({
        companyTenantId: company.id,
        planId: data.subscriptionId,
        amount: plan.cost,
      });

    // 4. Crear preaprobación en Mercado Pago
    const response = await this.client.create({
      body: {
        payer_email: data.payer_email,
        auto_recurring: {
          frequency: 1,
          frequency_type: 'months',
          transaction_amount: plan.cost,
          currency_id: 'PEN',
        },
        reason: plan.name,
        back_url:
          'https://ideal-bryan-market-pharmacology.trycloudflare.com/Success',
        external_reference: `${paymentCompany.id}|${company.id}`,
      },
    });

    /*     console.log('Respuesta Mercado Pago', response); */

    // 5. Actualizar el registro con el paymentId real
    await this.BusSubscriptionsPanelRepository.updateSubscriptionPayment(
      paymentCompany.id,
      {
        paymentId: response.id!,
        amount: response.auto_recurring?.transaction_amount!,
      },
    );

    // 6. Devolver URL de pago
    return {
      init_point: response.init_point,
    };
  }

  async handleWebhook(subscriptionData: any) {
    if (!subscriptionData) return;

    const { type, data } = subscriptionData;
    try {
      // Suscripción
      if (type === 'subscription_preapproval') {
        const subscriptionId = data.id;
        const subscription = await this.client.get({ id: subscriptionId });

        /*  console.dir(subscription, { depth: null, colors: true });
         console.log('🔔 Estado de la suscripción:', subscription.status); */

        const [paymentCompanyId, companyId] =
          subscription.external_reference?.split('|') || [];
        /*   console.log('🧾 PaymentCompanyId:', paymentCompanyId);
          console.log('🏢 CompanyId:', companyId); */

        if (subscription.status === 'authorized') {
          this.webhookCache[paymentCompanyId] =
            this.webhookCache[paymentCompanyId] || {};
          this.webhookCache[paymentCompanyId].subscription = true;
          this.webhookCache[paymentCompanyId].subscriptionData = subscription;
        } else return;
      }

      // Pago
      if (type === 'payment') {
        const paymentId = data.id;
        const payment = await this.paymentClient.get({ id: paymentId });

        /* console.dir(payment, { depth: null, colors: true }); */
        /*      console.log('💰 Estado del pago:', payment); */

        const [paymentCompanyId, companyId] =
          payment.external_reference?.split('|') || [];
        /*   console.log('🧾 PaymentCompanyId:', paymentCompanyId);
          console.log('🏢 CompanyId:', companyId); */

        if (payment.status === 'approved') {
          this.webhookCache[paymentCompanyId] =
            this.webhookCache[paymentCompanyId] || {};
          this.webhookCache[paymentCompanyId].payment = true;
          this.webhookCache[paymentCompanyId].paymentData = payment;
        } else return;
      }

      // Validación final
      for (const accountId in this.webhookCache) {
        const cache = this.webhookCache[accountId];
        if (cache.subscription && cache.payment) {
          const sub = cache.subscriptionData;
          const pay = cache.paymentData;
          console.log('datos completos pa:');
          console.dir(sub, { depth: null, colors: true });

          console.log('🎉 Suscripción y pago validados:', accountId);
          console.log(
            'data a pasar',
            pay?.payment_method?.type,
            pay?.id,
            sub?.auto_recurring.frequency_type,
          );
          const [paymentCompanyId, companyId] =
            sub.external_reference?.split('|') || [];

          // Actualizar el pago
          const updatepago =
            await this.BusSubscriptionsPanelRepository.updateSubscriptionPaymentStatus(
              paymentCompanyId,
              {
                status: 'APPROVED',
                approvedAt: new Date().toISOString(),
                endDate: sub.next_payment_date,
                method: pay?.payment_method?.type || null,
                gatewayId: pay?.id || null,
                period: sub?.period || null,
              },
            );

          // Actualizar la compañía
          const companyupdate =
            await this.BusSubscriptionsPanelRepository.updateCompanyTenant(
              companyId,
              {
                status: 'ACTIVE',
              },
            );
          const userupdate =
            await this.BusSubscriptionsPanelRepository.updateUserInitial(
              companyId,
              {
                isActive: true,
              },
            );
          console.log('datos de actualizacion del user ', userupdate);
          console.log('datos de actualizacion de company', companyupdate);
          console.log('datos de actualizacion de updatepago', updatepago);

          delete this.webhookCache[accountId];
        }
      }
    } catch (err) {
      console.error('❌ Error al procesar webhook:', err);
    }
  }

  async updateBusPanelPlan(
    adminId: string,
    id: string,
    dto: UpdateBusPanelPlanDto,
  ) {
    return this.BusSubscriptionsPanelRepository.updateBusPanelPlan(
      adminId,
      id,
      dto,
    );
  }

  async deleteBusPanelPlan(adminId: string, id: string) {
    return this.BusSubscriptionsPanelRepository.deleteBusPanelPlan(adminId, id);
  }
}
