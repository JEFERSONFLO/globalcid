import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { UpdateEmpresaDto } from 'src/aplication/dtos/panelbus/facturador-provisor/emisor/emisor.dto';
import { CreateProvisorDto } from 'src/aplication/dtos/panelbus/facturador-provisor/facturadorprovisor.dto';
import { VoucherDto } from 'src/aplication/dtos/panelbus/facturador-provisor/voucher.dto';
import { PrismaFacturadorprovisorRepository } from 'src/infrastructure/persistence/prisma/panelbus/facturador-provisor/facturadorprovisor.repository';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
@Injectable()
export class FacturadorprovisorUseCase {
  constructor(
    private readonly facturepository: PrismaFacturadorprovisorRepository,
    private readonly httpService: HttpService,
  ) {}

  async createProvisor(account: string, data: CreateProvisorDto): Promise<any> {
    const response = await fetch('http://facturador-provision.test/api/provision', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': process.env.KEY_PROVISOR!,
      },
      body: JSON.stringify({
        subdomain: data.subdomain,
      }),
    });

    if (!response.ok) {
      let errorData: any;

      try {
        errorData = await response.json();
      } catch {
        errorData = await response.text();
      }

      const errorToShow = {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
      };

      console.error('FACTURADOR PROVISION ERROR:', JSON.stringify(errorToShow, null, 2));
      throw new Error(JSON.stringify(errorToShow));
    }
    const responseData = await response.json();

    const subdomain = await this.facturepository.domain(account, data);
    return { provisor: responseData, company: subdomain };
  }
  async validation(account: any) {
    return this.facturepository.validation(account);
  }

  async myApi(account: any) {
    return this.facturepository.myApi(account);
  }

  async newkey(account: any) {
    const api = await this.myApi(account);
    const url = `${api.baseurl}empresa/genkey.php`;

    const apiKey = randomBytes(32).toString('hex');

    const response = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${api.apiKey}`,
      },
      body: JSON.stringify({
        id: 1,
        api_key: apiKey,
      }),
    });

    const raw = await response.text();

    let data: any;
    try {
      data = JSON.parse(raw);
    } catch {
      data = raw;
    }

    /*         console.log('==============================');
                        console.log('STATUS:', response.status);
                        console.log('OK:', response.ok);
                        console.log('HEADERS:', Object.fromEntries(response.headers.entries()));
                        console.log('RAW RESPONSE:', raw);
                        console.log('PARSED DATA:', data);
                        console.log('=============================='); */

    if (!response.ok) {
      /*  console.log('ERROR API EXTERNA:', {
                             status: response.status,
                             statusText: response.statusText,
                             data,
                         }); */
    } else {
      await this.facturepository.newkey(account, apiKey);
    }

    return {
      data,
    };
  }
  async emisor(account: any) {
    const api = await this.myApi(account);
    const url = `${api.baseurl}empresa/emisor.php`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${api.apiKey}`,
      },
    });
    let data: any;

    try {
      data = await response.json();
    } catch {
      data = await response.text();
    }
    if (!response.ok) {
      const errorToShow = {
        status: response.status,
        statusText: response.statusText,
        error: data,
      };

      console.log('error de respuesta de api key ', JSON.stringify(errorToShow));
    }
    const panel = api.baseurl.replace(/\/api\/external\/?$/, '/');
    return {
      data,
      url: panel,
    };
  }

  async updateEmisor(account: string, data: UpdateEmpresaDto) {
    const api = await this.myApi(account);

    const response = await fetch(`${api.baseurl}empresa/actualizar.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: api.apiKey ?? '',
      },
      body: JSON.stringify(data),
    });

    const raw = await response.text();

    let parsed: any;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = raw;
    }

    if (!response.ok) {
      const errorToShow = {
        status: response.status,
        statusText: response.statusText,
        error: parsed,
      };

      console.error('ERROR EN ACTUALIZAR EL EMISOR:', errorToShow);

      throw new Error(JSON.stringify(errorToShow));
    }

    console.log('RESPUESTA UPDATE EMISOR:', {
      status: response.status,
      statusText: response.statusText,
      data: parsed,
    });

    return parsed;
  }

  async IssueVoucher(account: string, data: VoucherDto) {
    const api = await this.myApi(account);
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${api.baseurl}factu/factu.php`,
          {
            ...data,
          },
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: api.apiKey ?? '',
            },

            withCredentials: true,
          },
        ),
      );

      return {
        success: true,
        account,
        html: response.data,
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
