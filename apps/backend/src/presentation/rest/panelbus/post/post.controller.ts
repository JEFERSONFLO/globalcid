import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PostUseCase } from 'src/aplication/use-cases/panelbus/CompanyTenant/post/post.use-case';
import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
// dto/login.dto.ts
import { Response } from 'express';
import { ConfirmReservationPostDto, UrltkData } from 'src/aplication/dtos/panelbus/post/post.dto';
import { AgregarCarritoDto } from 'src/aplication/use-cases/panelbus/layout/agregar.carrito.use-case';
import { CrearFacturaDto } from 'src/aplication/use-cases/panelbus/layout/factura.dto';
import { LoginFactDto } from 'src/aplication/dtos/panelbus/post/login.dto';

@ApiTags('Panel - Bus - Post - Invoice')
@Controller('post')
export class PostController {
  constructor(private readonly postUseCase: PostUseCase) { }

  // ==================== ENDPOINTS EXISTENTES ====================

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('buses/admin/:date/:routeId/')
  async listBusadmin(
    @CurrentAdminCompany() account: any,
    @Param('date') date: string,
    @Param('routeId') routeId: string,
  ) {
    return this.postUseCase.listBusAdmin(account.id, date, routeId);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('buse/:id')
  async busById(@CurrentAdminCompany() account: any, @Param('id') id: string) {
    return this.postUseCase.busById(account.id, id);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('method-payment')
  async methodPayment(@CurrentAdminCompany() account: any) {
    return await this.postUseCase.methodPayment(account.id);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('ubigeo')
  async ubigeo(@CurrentAdminCompany() account: any) {
    return await this.postUseCase.ubigeo(account.id);
  }

  // ==================== NUEVOS ENDPOINTS DE FACTURACIÓN ====================

  // PRODUCTOS
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('productos')
  @ApiOperation({ summary: 'Listar productos' })
  async listarProductos(
    @CurrentAdminCompany() account: any,
    @Query('idSucursal') idSucursal?: string,
  ) {
    return this.postUseCase.listarProductos(
      account.id,
      idSucursal ? parseInt(idSucursal) : undefined,
    );
  }

  // CLIENTES
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('cliente/buscar')
  @ApiOperation({ summary: 'Buscar cliente por DNI o RUC' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        docIdentidad: { type: 'string', example: '12345678' },
        tipoDoc: { type: 'string', example: '1' },
      },
    },
  })
  async buscarCliente(
    @CurrentAdminCompany() account: any,
    @Body() body: { docIdentidad: string; tipoDoc?: string },
  ) {
    return this.postUseCase.buscarCliente(account.id, body.docIdentidad, body.tipoDoc);
  }

  // CARRITO
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('carrito')
  @ApiOperation({ summary: 'Obtener carrito actual' })
  async obtenerCarrito(@CurrentAdminCompany() account: any) {
    return this.postUseCase.obtenerCarrito(account.id);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('carrito/agregar')
  @ApiOperation({ summary: 'Agregar producto al carrito' })
  @ApiResponse({ status: 200, description: 'Producto agregado al carrito' })
  @ApiResponse({ status: 422, description: 'Campos requeridos faltantes o inválidos' })
  async agregarCarrito(@CurrentAdminCompany() account: any, @Body() body: AgregarCarritoDto) {
    return this.postUseCase.agregarCarrito(account.id, body);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('carrito/editar-cantidad')
  @ApiOperation({ summary: 'Editar cantidad de un producto' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        idProducto: { type: 'number', example: 1 },
        cantidad: { type: 'number', example: 5 },
        idSucursal: { type: 'number', example: 1 },
      },
    },
  })
  async editarCantidadCarrito(
    @CurrentAdminCompany() account: any,
    @Body() body: { idProducto: number; cantidad: number; idSucursal?: number },
  ) {
    return this.postUseCase.editarCantidadCarrito(account.id, body);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Delete('carrito/eliminar/:index')
  @ApiOperation({ summary: 'Eliminar item del carrito por índice' })
  async eliminarItemCarrito(@CurrentAdminCompany() account: any, @Param('index') index: string) {
    return this.postUseCase.eliminarItemCarrito(account.id, parseInt(index));
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('carrito/vaciar')
  @ApiOperation({ summary: 'Vaciar carrito completamente' })
  async vaciarCarrito(@CurrentAdminCompany() account: any) {
    return this.postUseCase.vaciarCarrito(account.id);
  }

  // FACTURACIÓN

  // En PostController, agrega este método
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('login')
  @ApiOperation({ summary: 'Login para acceder a la API de facturación' })
  @ApiBody({ type: LoginFactDto })
  async login(@CurrentAdminCompany() account: any, @Body() loginDto: LoginFactDto) {
    return this.postUseCase.login(account.id, loginDto.usuario, loginDto.password);
  }
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('logout')
  @ApiOperation({ summary: 'Logout para cerrar sesión en la API de facturación' })
  async logout(@CurrentAdminCompany() account: any) {
    return this.postUseCase.logout(account.id);
  }
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('validate')
  @ApiOperation({ summary: 'Validar si la sesión está activa' })
  @ApiResponse({ status: 401, description: 'Sesión inválida o expirada' })
  async validateSession(@CurrentAdminCompany() account: any) {
    return this.postUseCase.validateSession(account.id);
  }
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('verificar-sesion')
  @ApiOperation({ summary: 'Verificar si la sesión en FAT está activa' })
  async verificarSesion(@CurrentAdminCompany() account: any) {
    return this.postUseCase.verificarSesion(account.id);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('factura/crear')
  @ApiOperation({ summary: 'Crear factura/boleta/nota de venta' })
  @ApiResponse({ status: 200, description: 'Comprobante emitido exitosamente' })
  @ApiResponse({ status: 422, description: 'Datos inválidos o faltantes' })
  async crearFactura(@CurrentAdminCompany() account: any, @Body() body: CrearFacturaDto) {
    return this.postUseCase.crearFactura(account.id, body);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('ventas/:reservationId/recuperar')
  @ApiOperation({ summary: 'Consultar una venta de caja cobrada sin reemitir comprobantes' })
  async recuperarVentaCaja(
    @CurrentAdminCompany() account: any,
    @Param('reservationId', new ParseUUIDPipe()) reservationId: string,
  ) {
    return this.postUseCase.recuperarVentaCaja(account.id, reservationId);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('')
  @ApiOperation({ summary: 'Reserva y comprobante de venta' })
  async facturaReservation(
    @CurrentAdminCompany() account: any,
    @Body() data: ConfirmReservationPostDto,
  ) {
    return this.postUseCase.facturaReservation(account.id, data);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('comprobante')
  async tk(@CurrentAdminCompany() account: any, @Query() data: UrltkData, @Res() res: Response) {
    const pdf = await this.postUseCase.tk(account.id, data);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="ticket.pdf"',
    });

    res.send(pdf);
  }
}

/*  "a4": "https://fat.test/vistas/print/printer/?idCo=76&a4=A4",
      "ticket": "https://fat.test/vistas/print/printer/?idCo=76&tk=TK" */
