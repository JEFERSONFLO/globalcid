import { Body, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { BusStatus, ReservationStatus } from 'generated/prisma/client';
import {
    CreateAdminDto,
    CreateAdminWithRoleDto,
} from 'src/aplication/dtos/admin/create-admin.dto';
import {
    CreateAvailable,
    UpdateAvailable,
} from 'src/aplication/dtos/admin/bus-availability.dto';
import {
    CreateTerminalDto,
    UpdateTerminalDto,
} from 'src/aplication/dtos/admin/terminal.dto';
import { CreateChoferDto, UpdateChoferDto } from 'src/aplication/dtos/panelbus/company-tenant/chofer/chofer.dto';
import { ConfirmReservationDto } from 'src/aplication/dtos/CompanyTenant/companyTenant.use-case';
import {
    CreateBusDto,
    CreateBusServiceDto,
    CreateServiceDto,
    EditBusDto,
} from 'src/aplication/dtos/CompanyTenant/subjectToCompany/subjectToCompany.use-case';
import { PrismaSubjectToCompanyRepository } from 'src/infrastructure/persistence/prisma/CompanyTenant/subjectToCompany/subjectToCompany.repository';
import { ReservationStatusSP, RolesAdmin } from 'src/presentation/rest/panelbus/companytenant/subjectToCompany/subject.to.company.controller';
import { firstValueFrom } from 'rxjs';
import { HttpService } from '@nestjs/axios';
import { PrismaFacturadorprovisorRepository } from 'src/infrastructure/persistence/prisma/panelbus/facturador-provisor/facturadorprovisor.repository';
@Injectable()
export class SubjectToCompanyUseCase {
    constructor(
        private readonly subjectToCompanyRepository: PrismaSubjectToCompanyRepository,
        private readonly httpService: HttpService, private readonly facturepository: PrismaFacturadorprovisorRepository,
    ) { }
   

 
    async createService(adminId: string, data: CreateServiceDto) {
        return this.subjectToCompanyRepository.createService(adminId, data);
    }
    async listBuses(adminId: string, routeId?: string) {
        return this.subjectToCompanyRepository.listBuses(adminId, routeId);
    }
    async seats(adminId: string, busId: string) {
        return this.subjectToCompanyRepository.seats(adminId, busId);
    }
    async seatsClient(accountId: string, busId: string) {
        return this.subjectToCompanyRepository.seatsClient(accountId, busId);
    }

    async seatsClientV2(busId: string) {
        return this.subjectToCompanyRepository.seatsClientV2(busId);
    }
    async reservationcompany(accountId: string, data: ConfirmReservationDto) {
        return this.subjectToCompanyRepository.reservationcompany(accountId, data);
    }
    async listServices(adminId: string) {
        return this.subjectToCompanyRepository.listServices(adminId);
    }





    async reservationcompanyId(accountId: string, idReservation: string) {
        return this.subjectToCompanyRepository.reservationcompanyId(
            accountId,
            idReservation,
        );
    }
    async reservationHistory(
        accountId: string,
        status?: ReservationStatus,
        page: number = 1,
        perPage: number = 10,
    ) {
        return this.subjectToCompanyRepository.reservationHistory(
            accountId,
            status,
            page,
            perPage,
        );
    }

    async reservationAll(adminId: string, status?: ReservationStatusSP) {
        return this.subjectToCompanyRepository.reservationAll(adminId, status);
    }
    async adminAll(adminId: string, role?: RolesAdmin) {
        return this.subjectToCompanyRepository.adminAll(adminId, role);
    }


    async roles(adminId: string) {
        return this.subjectToCompanyRepository.roles(adminId);
    }

   
    async myApi(account: any) {
        return this.facturepository.myApi(account);
    }
   




 

 



  

    async getconnectvalid(adminId: string) {
        return this.subjectToCompanyRepository.getconnectvalid(adminId)
    }



    async validateBillingType(busid: string) {
        return this.subjectToCompanyRepository.validateBillingType(busid)

    }



    async companyTokens(busid: string) {
        return this.subjectToCompanyRepository.companyTokens(busid)
    }






}

