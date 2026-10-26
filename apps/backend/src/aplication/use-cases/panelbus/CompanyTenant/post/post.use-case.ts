import { HttpService } from '@nestjs/axios';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { PrismaPostRepository } from 'src/infrastructure/persistence/prisma/panelbus/company-tenant/post/post.repository';
import { PrismaFacturadorprovisorRepository } from 'src/infrastructure/persistence/prisma/panelbus/facturador-provisor/facturadorprovisor.repository';
import { CrearFacturaDto } from '../../layout/factura.dto';
import { ConfirmReservationDto } from 'src/aplication/dtos/CompanyTenant/companyTenant.use-case';
import { ConfirmReservationPostDto, UrlA4Data, UrltkData } from 'src/aplication/dtos/panelbus/post/post.dto';
import * as https from 'https';
import { AgregarCarritoDto } from '../../layout/agregar.carrito.use-case';
import { BoletoData } from './boleto.generator';

@Injectable()
export class PostUseCase {
  private carritos: Map<string, any[]> = new Map();
  private sessionCookies: Map<string, string> = new Map();

  constructor(
    private readonly postRepository: PrismaPostRepository,
    private readonly facturepository: PrismaFacturadorprovisorRepository,
    private readonly httpService: HttpService,
  ) { }

  async myApi(account: any) {
    return this.facturepository.myApi(account);
  }

  // ==================== MÉTODOS EXISTENTES ====================

  async listBusAdmin(accounId: string, date: string, routeId: string) {
    return this.postRepository.listBusAdmin(accounId, date, routeId);
  }

  async busById(accounId: string, id: string) {
    return this.postRepository.busById(accounId, id);
  }

  async methodPayment(accounId: string) {
    const api = await this.myApi(accounId);
    const url = `${api.baseurl}metodos/medio.php`;

    try {
      const response = await firstValueFrom(
        this.httpService.get(`${url}`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: api.apiKey ?? '',
          },
          withCredentials: true,
        }),
      );

      return {
        success: true,
        data: response.data.data,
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

  async ubigeo(accounId: string) {
    const api = await this.myApi(accounId);
    const url = `${api.baseurl}ubigeo/ubigeo.php`;
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${url}`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: api.apiKey ?? '',
          },
          withCredentials: true,
        }),
      );

      return response.data;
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

  // ==================== LOGIN ====================

  async login(accountId: string, usuario: string, password: string): Promise<any> {
    const api = await this.myApi(accountId);
    const loginUrl = `${api.baseurl}auth/login.php`;

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          loginUrl,
          { usuario, password },
          {
            headers: {
              'Content-Type': 'application/json',
            },
            withCredentials: true,
          }
        )
      );
      console.log("respuesta del login ", response.data)
      if (response.data.status === 'success') {
        const cookies = response.headers['set-cookie'];
        if (cookies && cookies.length > 0) {
          const sessionCookie = cookies.find(c => c.includes('PHPSESSID'));
          if (sessionCookie) {
            this.sessionCookies.set(accountId, sessionCookie.split(';')[0]);
            console.log(`✅ Sesión guardada para account ${accountId}`);
          }
        }

        return {
          status: 'success',
          message: 'Login exitoso',
          data: response.data.data,
          session_active: true
        };
      } else {
        throw new HttpException(
          { message: response.data.message || 'Error en login' },
          HttpStatus.UNAUTHORIZED
        );
      }
    } catch (error: any) {
      throw new HttpException(
        {
          message: 'Error al autenticar en el sistema FAT',
          error: error.response?.data || error.message,
        },
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  async logout(accountId: string): Promise<any> {
    const api = await this.myApi(accountId);
    const logoutUrl = `${api.baseurl}auth/logout.php`;

    try {
      // Obtener la cookie guardada previamente
      const savedCookie = this.sessionCookies.get(accountId);

      const headers: any = {
        'Content-Type': 'application/json',
      };

      // Si tenemos la cookie guardada, la enviamos
      if (savedCookie) {
        headers.Cookie = savedCookie;
      }

      const response = await firstValueFrom(
        this.httpService.post(
          logoutUrl,
          {},
          {
            headers: headers,
            withCredentials: true,
          }
        )
      );

      if (response.data.status === 'success') {
        // Limpiar la cookie guardada
        this.sessionCookies.delete(accountId);

        return {
          status: 'success',
          message: 'Logout exitoso',
          session_active: false
        };
      } else {
        throw new HttpException(
          { message: response.data.message || 'Error en logout' },
          HttpStatus.BAD_REQUEST
        );
      }
    } catch (error: any) {
      // Aún si hay error, limpiamos la cookie local
      this.sessionCookies.delete(accountId);

      throw new HttpException(
        {
          message: 'Error al cerrar sesión en el sistema FAT',
          error: error.response?.data || error.message,
        },
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }


  async validateSession(accountId: string): Promise<any> {
    const api = await this.myApi(accountId);
    const validateUrl = `${api.baseurl}auth/validate.php`;

    try {
      const cookie = this.sessionCookies.get(accountId);

      const response = await firstValueFrom(
        this.httpService.get(validateUrl, {
          headers: {
            ...(cookie && { Cookie: cookie }),
          },
          withCredentials: true,
        }),
      );

      console.log('respuesta del validate', response.data);

      if (response.data.status === 'success' && response.data.authenticated) {
        return {
          status: 'success',
          authenticated: true,
          message: 'Sesión activa',
          data: response.data.data,
        };
      }

      this.sessionCookies.delete(accountId);

      return {
        status: 'error',
        authenticated: false,
        message: response.data.message || 'Sesión inválida o expirada',
      };
    } catch (error: any) {
      const responseData = error.response?.data;

      // Caso esperado: sesión vencida
      if (
        responseData?.authenticated === false ||
        responseData?.message?.includes('No hay sesión activa')
      ) {
        console.warn('sesión no activa', responseData);

        this.sessionCookies.delete(accountId);

        return {
          status: 'error',
          authenticated: false,
          message: responseData.message,
        };
      }

      // Error real
      console.error('error validate', responseData || error.message);

      throw new HttpException(
        {
          message: 'Error al validar sesión',
          error: responseData || error.message,
        },
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
  // ==================== FACTURACIÓN API ====================

  /**
   * Obtiene la URL base según el tipo de operación
   * @param accountId ID de la cuenta
   * @param forInvoice Si es true, usa V4 (cURL para facturación), si es false usa V3 (include_once para operaciones normales)
   */
  private async getFacturacionBaseUrl(accountId: string, forInvoice: boolean = false): Promise<string> {
    const api = await this.myApi(accountId);
    const version = forInvoice ? 'factuv4.php' : 'factuv3.php';
    return `${api.baseurl}factu/${version}`;
  }

  /**
   * Llamada a la API de facturación
   * @param forInvoice Si es true, usa V4 para facturación (evita error de licencia)
   */
  private async callFacturacionApi(
    accountId: string,
    action: string,
    method: 'GET' | 'POST' = 'POST',
    data?: any,
    forInvoice: boolean = false,
  ): Promise<any> {
    const baseUrl = await this.getFacturacionBaseUrl(accountId, forInvoice);
    const api = await this.myApi(accountId);
    const url = `${baseUrl}?action=${action}`;
    const cookie = this.sessionCookies.get(accountId) || '';

    console.log(`📡 Llamando a API: ${action}`);
    console.log(`🌐 URL: ${url}`);
    console.log(`📁 Versión: ${forInvoice ? 'V4 (cURL para facturación)' : 'V3 (include_once)'}`);

    try {
      let response;

      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': api.apiKey,
          'Cookie': cookie,
        },
        withCredentials: true,
      };

      if (method === 'GET') {
        response = await firstValueFrom(this.httpService.get(url, config));
      } else {
        response = await firstValueFrom(this.httpService.post(url, data || {}, config));
      }

      const newCookies = response.headers['set-cookie'];
      if (newCookies && newCookies.length > 0) {
        const sessionCookie = newCookies.find(c => c.includes('PHPSESSID'));
        if (sessionCookie) {
          this.sessionCookies.set(accountId, sessionCookie.split(';')[0]);
        }
      }

      return response.data;
    } catch (error: any) {
      console.error(`❌ Error en ${action}:`, error.message);

      if (error.response?.status === 401) {
        this.sessionCookies.delete(accountId);
        throw new HttpException(
          {
            message: 'Sesión expirada. Debe hacer login nuevamente.',
            requires_login: true,
          },
          HttpStatus.UNAUTHORIZED,
        );
      }

      throw new HttpException(
        {
          message: 'Error consumiendo API de facturación',
          status: error.response?.status || 500,
          error: error.response?.data || error.message,
        },
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ==================== PRODUCTOS ====================
  // Usa V3 (include_once) - No da error de licencia

  async listarProductos(accountId: string, idSucursal?: number) {
    const data = idSucursal ? { idSucursal } : {};
    // forInvoice = false → usa V3

    return this.callFacturacionApi(accountId, 'listar_productos', 'POST', data, false);
  }

  // ==================== CLIENTES ====================
  // Usa V3 (include_once)

  async buscarCliente(accountId: string, docIdentidad: string, tipoDoc?: string) {
    // forInvoice = false → usa V3
    return this.callFacturacionApi(accountId, 'buscar_cliente', 'POST', {
      docIdentidad,
      tipoDoc: tipoDoc || (docIdentidad.length === 11 ? '6' : '1')
    }, false);
  }

  // ==================== CARRITO ====================
  // Usa V3 (include_once)

  async obtenerCarrito(accountId: string) {
    // forInvoice = false → usa V3
    return this.callFacturacionApi(accountId, 'obtener_carrito', 'GET', undefined, false);
  }

  async agregarCarrito(accountId: string, data: AgregarCarritoDto) {
    if (!data.name_description || !data.cantidad) {
      throw new HttpException(
        { message: "Se requiere idProducto y cantidad" },
        HttpStatus.UNPROCESSABLE_ENTITY
      );
    }

    const payload = {
      name_description: data.name_description,
      cantidad: data.cantidad,
      precio_unitario: data.precio_unitario,
      moneda: data.moneda || 'PEN',
      id_parent: data.id_parent,
      codigoafectacion: data.codigoafectacion || '10',
      icbper: data.icbper || 0
    };

    // forInvoice = false → usa V3
    return this.callFacturacionApi(accountId, 'agregar_carrito', 'POST', payload, false);
  }

  async editarCantidadCarrito(accountId: string, data: { idProducto: number; cantidad: number; idSucursal?: number }) {
    if (!data.idProducto || !data.cantidad) {
      throw new HttpException(
        { message: "Se requiere idProducto y cantidad" },
        HttpStatus.UNPROCESSABLE_ENTITY
      );
    }

    // forInvoice = false → usa V3
    return this.callFacturacionApi(accountId, 'editar_cantidad', 'POST', {
      idProducto: data.idProducto,
      cantidad: data.cantidad,
      idSucursal: data.idSucursal || 1
    }, false);
  }

  async eliminarItemCarrito(accountId: string, index: number) {
    // forInvoice = false → usa V3
    return this.callFacturacionApi(accountId, 'eliminar_item_carrito', 'POST', { index }, false);
  }

  async vaciarCarrito(accountId: string) {
    // forInvoice = false → usa V3
    return this.callFacturacionApi(accountId, 'vaciar_carrito', 'POST', {}, false);
  }

  // ==================== FACTURACIÓN ====================
  // Usa V4 (cURL) - Para evitar error de licencia

  async crearFactura(accountId: string, data: CrearFacturaDto) {
    const payload = {
      tipo_comprobante: data.tipo_comprobante,
      moneda: data.moneda ?? 'PEN',
      id_parent: data.id_parent ?? 1,
      serie: data.serie ?? '1',
      descuento_global: data.descuento_global ?? 0,
      metodo_pago: data.metodo_pago ?? '001',
      comentario: data.comentario ?? '',
      envio_sunat: data.envio_sunat ?? 'enviar',
      cliente: {
        tipoDoc: data.cliente.tipoDoc ?? (data.cliente.docIdentidad.length === 11 ? '6' : '1'),
        docIdentidad: data.cliente.docIdentidad,
        razon_social: data.cliente.razon_social,
        email: data.cliente.email ?? '',
        direccion: data.cliente.direccion ?? '',
        celular: data.cliente.celular ?? '',
        ubigeo: data.cliente.ubigeo ?? '',
      },
      items: data.items.map(item => ({
        name_description: item.name_description,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario,
        codigoafectacion: item.codigoafectacion ?? '10',
        icbper: item.icbper ?? 0,
      })),
    };

    const result = await this.callFacturacionApi(accountId, 'crear_factura_directa', 'POST', payload, true);

    if (result.status === 'success') {
      await this.vaciarCarrito(accountId);
    }

    return result;
  }

  
  async recuperarVentaCaja(accountId: string, reservationId: string) {
    return this.postRepository.recuperarVentaCaja(accountId, reservationId);
  }

  async facturaReservation(accountId: string, data: ConfirmReservationPostDto) {
    // Primero registramos el cobro y aseguramos el asiento. Si la facturación externa
    // falla, NO revertimos una venta ya cobrada ni sugerimos cobrar otra vez.
    const { reservation } = await this.postRepository.facturaReservation(accountId, data);
    const comprobantePendiente = {
      status: 'partial',
      reservationId: reservation.id,
      reservationStatus: 'ACCEPTED',
      invoiceStatus: 'REVIEW',
      numero_comprobante: null,
      print: null,
      message: 'La venta y el pago están registrados, pero el comprobante requiere revisión. NO cobres ni registres otra venta; comunica el ID de reserva al responsable de facturación.',
    };
    try {
      const factura = await this.crearFactura(accountId, data.datafactura!);
      if (factura?.status !== 'success') {
        console.warn(`ReservationBus caja ${reservation.id}: facturación sin confirmación de éxito.`);
        return comprobantePendiente;
      }
      return {
        ...factura,
        reservationId: reservation.id,
        reservationStatus: 'ACCEPTED',
        invoiceStatus: 'ISSUED',
      };
    } catch (_error) {
      console.warn(`ReservationBus caja ${reservation.id}: facturación externa requiere revisión.`);
      return comprobantePendiente;
    }
  }



  async tk(accountId: string, data: UrltkData) {
    try {
      const cookie = this.sessionCookies.get(accountId);

      const response = await firstValueFrom(
        this.httpService.get(data.url, {
          responseType: 'arraybuffer',
          headers: {
            Cookie: cookie,
          }, withCredentials: true,
          httpsAgent: new https.Agent({
            rejectUnauthorized: false,
          }),
        }),
      );

      return Buffer.from(response.data);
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














  // ==================== VERIFICAR SESIÓN ====================
  // Usa V3 (include_once)

  async verificarSesion(accountId: string): Promise<any> {
    try {
      // forInvoice = false → usa V3
      const result = await this.callFacturacionApi(accountId, 'obtener_carrito', 'GET', undefined, false);
      return {
        status: 'success',
        session_active: true,
        carrito: result
      };
    } catch (error: any) {
      if (error.response?.status === 401 || error.message?.includes('Sesión expirada')) {
        return {
          status: 'error',
          session_active: false,
          message: 'Sesión expirada, necesita login nuevamente'
        };
      }
      throw error;
    }
  }
}