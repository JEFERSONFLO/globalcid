import { HttpService } from '@nestjs/axios';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaFacturadorprovisorRepository } from 'src/infrastructure/persistence/prisma/panelbus/facturador-provisor/facturadorprovisor.repository';
import { PrismaSunatrepository } from 'src/infrastructure/persistence/prisma/sunat/sunat.repository';
import { firstValueFrom } from 'rxjs';
import { SunatSearchClientDto } from 'src/aplication/dtos/sunat/sunat.dto';
@Injectable()
export class SunatUseCase {
    constructor(
        private readonly facturepository: PrismaFacturadorprovisorRepository,
        private readonly httpService: HttpService,
    ) { }
    async myApi(account: string) {
        return this.facturepository.myApi(account);
    }

    async searchClient(account: string, data: SunatSearchClientDto) {
        const api = await this.myApi(account);
        const url = `${api.baseurl}/factu/factu.php?action=buscar_cliente`;
        console.log('URL de la API:', url);
        try {
            const response = await firstValueFrom(
                this.httpService.post(
                    url,
                    {
                        ...data,
                    },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${api.apiKey}`,
                        },

                        withCredentials: true,
                    },
                ),
            );
            return {
                success: true,
                data: response.data,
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
}
