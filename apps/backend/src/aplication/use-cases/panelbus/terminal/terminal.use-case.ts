import { Injectable } from '@nestjs/common';
import { CreateTerminalDto, UpdateTerminalDto } from 'src/aplication/dtos/admin/terminal.dto';
import { PrismaFacturadorprovisorRepository } from 'src/infrastructure/persistence/prisma/panelbus/facturador-provisor/facturadorprovisor.repository';
import { PrismaPanelBusTerminalRepository } from 'src/infrastructure/persistence/prisma/panelbus/terminal/terminal.repository';
import { firstValueFrom } from 'rxjs';
import { HttpService } from '@nestjs/axios';
@Injectable()
export class PanelBusTerminalUseCase {
  constructor(
    private readonly httpService: HttpService,
    private readonly terminalrepository: PrismaPanelBusTerminalRepository,
    private readonly facturepository: PrismaFacturadorprovisorRepository,
  ) { }

  async terminales(adminId: string, page: number, limit: number, status?: string) {
    return this.terminalrepository.terminales(adminId, page, limit, status);
  }
  async myApi(account: any) {
    return this.facturepository.myApi(account);
  }
  async createterminal(adminId: string, data: CreateTerminalDto) {
    console.log('🔄 [1] Iniciando createterminal con código:', data.codigo);

    const api = await this.myApi(adminId);
    const url = `${api.baseurl}sucursales/create.php`;
    const terminal = await this.terminalrepository.createterminal(adminId, data);
    console.log('🔄 [2] Enviando a API externa...');
    const response = await firstValueFrom(
      this.httpService.post(
        url,
        { ...data, id_parent: terminal.id },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: api.apiKey,
          },
          withCredentials: true,
        },
      ),
    );
    console.log('✅ [3] Respuesta API externa:', response.data);

    console.log('🔄 [4] Llamando a repositorio local...');

    console.log('✅ [5] Repositorio local completado');

    return {
      success: true,
      data: response.data?.data,
    };
  }

  async updateTerminal(adminId: string, terminalId: string, data: UpdateTerminalDto) {
    return this.terminalrepository.updateTerminal(adminId, terminalId, data);
  }

  async changeStatus(adminId: string, terminalId: string, status: 'ACTIVE' | 'INACTIVE') {
    return this.terminalrepository.changeStatus(adminId, terminalId, status);
  }

  async deleteTerminal(adminId: string, terminalId: string) {
    return this.terminalrepository.deleteTerminal(adminId, terminalId);
  }
}
