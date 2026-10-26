import { BadGatewayException, ForbiddenException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  CompanyStatus,
  PlanBillingType,
  Status,
  SubscriptionPaymentStatus,
} from 'generated/prisma/client';
import * as bcrypt from 'bcryptjs';
import {
  CreateBusPanelPlanDto,
  UpdateBusPanelPlanDto,
} from 'src/aplication/dtos/admin/bus-subscriptions-panel/bus-panel-plan.dto';
import { Feature } from 'src/aplication/dtos/admin/bus-subscriptions-panel/features.dto';
import { SubscriptionPlanBusesDto } from 'src/aplication/dtos/BusSubscriptionsPanel/SubscriptionPlanBusesDto';

import {
  BusSubscriptionsPanelRepository,
  Features,
} from 'src/domain/repositories/BusSubscriptionsPanel/BusSubscriptionsPanel.repository';
import { MailService } from 'src/infrastructure/email/nodemailer-email.service';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaBusSubscriptionsPanelRepository
  implements BusSubscriptionsPanelRepository {

  constructor(
    /* private readonly jwtService: JwtService,
    private readonly emailRepository: MailService, */
  ) { }

  async AdminValid(adminId: string) {
    const account = await prisma.account.findUnique({
      where: { id: adminId },
    });
    if (!account) {
      throw new ForbiddenException(
        'No cuentas con los permisos suficientes para acceder a este recurso.',
      );
    }
  }

  async findAllPlanBuses() {
    return prisma.busPanelPlan.findMany({
      orderBy: [
        {
          status: "asc", // ACTIVE antes que DELETE
        },
        {
          name: "asc", // (opcional) orden interno
        },
      ],
      select: {
        id: true,
        name: true,
        description: true,
        maxVehicles: true,
        unlimitedVehicles: true,
        cost: true,
        hasMonthly: true,
        hasAnnual: true,
        discount: true,
        type: true,
        billingType: true,
        status: true,
        featuresPivot: {
          select: {
            feature: { select: { name: true } },
          },
        },
      },
    });
  }


  async findAllFeatures(adminId: string): Promise<Features[]> {
    await this.AdminValid(adminId);

    const features = await prisma.feature.findMany({
      select: {
        id: true,
        name: true,
        description: true,
      },
    });
    return features as Features[];
  }

  async createFeatures(adminId: string, features: Feature[]) {
    await this.AdminValid(adminId);

    return prisma.feature.createMany({
      data: features.map((f) => ({
        name: f.name,
        description: f.description,
        createdBy: adminId,
      })),
    });
  }

  async createbuspanelplan(adminId: string, dto: CreateBusPanelPlanDto) {
    await this.AdminValid(adminId);

    return prisma.busPanelPlan.create({
      data: {
        name: dto.name,
        maxVehicles: dto.maxVehicles,
        unlimitedVehicles: dto.unlimitedVehicles,
        description: dto.description,
        cost: dto.cost,
        hasMonthly: dto.hasMonthly,
        hasAnnual: dto.hasAnnual,
        discount: dto.discount ?? 0,
        adminCreatedId: adminId,
        commissionRate: dto.commissionRate,
        type: dto.type,
        billingType: dto.billingType
      },
    });
  }

  async updateBusPanelPlan(
    adminId: string,
    id: string,
    dto: UpdateBusPanelPlanDto,
  ) {
    await this.AdminValid(adminId);

    return prisma.busPanelPlan.update({
      where: { id },
      data: {
        name: dto.name,
        maxVehicles: dto.maxVehicles,
        unlimitedVehicles: dto.unlimitedVehicles,
        description: dto.description,
        cost: dto.cost,
        hasMonthly: dto.hasMonthly,
        hasAnnual: dto.hasAnnual,
        discount: dto.discount,
        commissionRate: dto.commissionRate,
        type: dto.type,
        billingType: dto.billingType
      },
    });
  }
  async deleteBusPanelPlan(adminId: string, id: string) {
    await this.AdminValid(adminId);

    // Obtiene el plan actual
    const plan = await prisma.busPanelPlan.findUnique({
      where: { id },
      select: { status: true }
    });

    if (!plan) {
      throw new Error("Plan no encontrado");
    }

    // Alterna el estado
    const newStatus =
      plan.status === Status.Active ? Status.Inactive : Status.Active;

    return prisma.busPanelPlan.update({
      where: { id },
      data: {
        status: newStatus,
      },
    });
  }

  async firstSubcriptionPLan(subcriptionId: string) {
    return await prisma.busPanelPlan.findUnique({
      where: { id: subcriptionId },
      select: {
        name: true,
        hasAnnual: true,
        hasMonthly: true,
        cost: true,
      },
    });
  }

  async validateComission(subscriptionId: string) {
    const plan = await prisma.busPanelPlan.findUnique({
      where: { id: subscriptionId },
      select: {
        name: true,
        hasAnnual: true,
        hasMonthly: true,
        cost: true,
        billingType: true,
      },
    });

    if (!plan) {
      throw new BadGatewayException("El plan no existe");
    }

    if (!plan.billingType) {
      throw new BadGatewayException("El plan no tiene un tipo de facturación válido");
    }

    switch (plan.billingType) {
      case "COMMISSION":
        return { valid: true, billingType: "COMMISSION" };

      case "SUBSCRIPTION":
        return { valid: true, billingType: "SUBSCRIPTION" };

      default:
        throw new BadGatewayException("Tipo de facturación desconocido");
    }
  }




  async createCompanyTenant(data: SubscriptionPlanBusesDto) {
    const company = await prisma.companyTenant.create({
      data: {
        name: data.company_name,
        ruc: data.ruc_nit,
        phone: data.phone,
        address: data.address,
        email: data.payer_email,
        status: 'PENDING',
        type: data.type,
      },
    });
    const score = await prisma.companyScore.create({
      data: {
        companyId: company.id,
        average: 100,
        totalVotes: 0,
      },
    });
    return company;
  }

  async SubscriptionPayment(paymentCompanydata: CreateSubcriptionPayment) {
    return await prisma.subscriptionPayment.create({
      data: {
        companyTenantId: paymentCompanydata.companyTenantId,
        planId: paymentCompanydata.planId,
        startDate: new Date(),
        billingType: paymentCompanydata.billingType || "SUBSCRIPTION"
      },
    });
  }

  async updateSubscriptionPayment(
    id: string,
    data: Partial<CreateSubcriptionPayment>,
  ) {
    return await prisma.subscriptionPayment.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async updateSubscriptionPaymentStatus(
    id: string,
    data: Partial<CreateSubcriptionPayment>,
  ) {
    const subscription = await prisma.subscriptionPayment.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
    const subscriptionPaytment =
      await prisma.subscriptionPayment.findUnique({
        where: { id: subscription.id },
        select: {
          plan: {
            select: {
              name: true,
            },
          },
          companyTenantId: true,
        },
      });
    const companyTenantId = subscriptionPaytment?.companyTenantId;
    const companyTenant = await prisma.companyTenant.findUnique({
      where: { id: companyTenantId },
    });
    const user = await prisma.companyUser.findMany({
      where: {
        companyId: subscription.companyTenantId,
        role: { name: 'ADMIN' },
      },
    });
 /*    const update = await prisma.companyTenant.update({
      where: { id: subscription.companyTenantId },
      data: {
        status: 'ACTIVE',
      },
    }); */

    if (!user.length)
      throw new Error('No se encontró usuario ADMIN para esta empresa');

    /*  await this.emailRepository.sendGenericEmail({
       to: user[0].email,
       subject: 'Pago de suscripción exitoso',
       template: 'payment_success',
       context: {
         receipt_id: subscription.paymentId || '',
         date: new Date().toLocaleDateString('es-PE'),
         status: 'Completado',
         method: subscription.method || 'Tarjeta',
         gateway_id: subscription.paymentId || '',
         customer_name: user[0].first_name || '',
         customer_email: user[0].email || '',
         plan_name: subscriptionPaytment?.plan.name || '',
         period: 'Mensual',
         start_date: subscription.startDate,
         end_date: subscription.endDate,
         amount: subscription.amount,
         account_url: `https://${companyTenant?.name}.appreservas.com`,
         year: new Date().getFullYear(),
         company_name: companyTenant?.name,
         company_ruc: companyTenant?.ruc,
       },
     }); */

    return subscription;
  }

  async updateCompanyTenant(id: string, data: Partial<UpdateCompanyTenant>) {
    const updatedCompany = await prisma.companyTenant.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });

    const userExists = await prisma.companyUser.findFirst({
      where: { companyId: id, role: { name: 'ADMIN' } },
    });

    if (!userExists) {
      await this.createUserInitial(
        updatedCompany.id,
        updatedCompany.name,
        updatedCompany.email!,
      );
    }

    return updatedCompany;
  }

  async createUserInitial(companyId: string, name: string, email: string) {
    const hashedPassword = await bcrypt.hash(email, 10);
    const createUser = await prisma.companyUser.create({
      data: {
        companyId: companyId,
        first_name: name,
        email: email,
        password: hashedPassword,
        roleId: 'b730fc9b-e288-4cd4-a058-65038cc9888e',
        isActive: false,
      },
    });
  }
  async updateUserInitial(companyId: string, data: { isActive: boolean }) {
    return await prisma.companyUser.updateMany({
      where: { companyId },
      data,
    });
  }
}

export interface CreateSubcriptionPayment {
  companyTenantId: string;
  planId: string;
  amount?: number;
  paymentId?: string;
  status?: SubscriptionPaymentStatus;
  endDate?: string;
  approvedAt?: string;
  method?: string;
  gatewayId?: number;
  period?: string;
  billingType?: PlanBillingType
}
export interface UpdateCompanyTenant {
  status: CompanyStatus;
}
