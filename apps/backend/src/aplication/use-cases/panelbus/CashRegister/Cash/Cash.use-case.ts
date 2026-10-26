import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { CashDTO } from 'src/aplication/dtos/panelbus/cash-register/cash/cash-create.dto';
import { ChastUpdateDTO } from 'src/aplication/dtos/panelbus/cash-register/cash/cash-update.dto';
import { PrismaCashRepository } from 'src/infrastructure/persistence/prisma/panelbus/cash-register/Cash/PrismaCash.repository';
import { PrismaFacturadorprovisorRepository } from 'src/infrastructure/persistence/prisma/panelbus/facturador-provisor/facturadorprovisor.repository';
import { HttpService } from '@nestjs/axios';
@Injectable()
export class CashUseCase {
    constructor(
        private readonly chasrepo: PrismaCashRepository,
        private readonly facturepository: PrismaFacturadorprovisorRepository,
        private readonly httpService: HttpService,
    ) { }

    async myCashiers(accounId: string) {
        return this.chasrepo.myCashiers(accounId);
    }
    async all(accounId: string,
        page: number,
        limit: number
    ) {
        return this.chasrepo.all(accounId,page,limit);
    }
    async create(accounId: string, data: CashDTO) {
        const api = await this.facturepository.myApi(accounId);

        const url = `${api.baseurl}caja/create.php`;
        console.log('api de la url', url, 'datos recibidos', data);

        try {
            // 1. Enviar primero a API externa
            const response = await firstValueFrom(
                this.httpService.post(
                    url,
                    {
                        nombre: data.name,
                        numero_caja: data.code,
                    },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: api.apiKey,
                        },
                        withCredentials: true,
                    },
                ),
            );

            const terminalCreated = response.data?.data;
            console.log('respuesta de la api interna', response.data);

            // 2. Guardar solo si API externa fue exitosa
            await this.chasrepo.create(accounId, data);

            return {
                success: true,
                data: terminalCreated,
            };
        } catch (error: any) {
            throw new HttpException(
                {
                    message: 'Error consumiendo API externa',
                    status: error.response?.status || 500,
                    error: error.response?.data || error.message,
                },
                error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }
    /*       */

    async update(id: string, accounId: string, data: ChastUpdateDTO) {
        return this.chasrepo.update(id, accounId, data);
    }

    async delete(id: string, accountId: string) {
        return this.chasrepo.delete(id, accountId);
    }
}
