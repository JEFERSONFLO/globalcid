import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation } from '@nestjs/swagger';
import { GoingtopickupDto } from 'src/aplication/dtos/app/reservation/goingtopickup.dto';
import { PickedUpDto } from 'src/aplication/dtos/app/reservation/pickedup.dto';
import { RatingDto } from 'src/aplication/dtos/app/reservation/rating.dto';
import { CreateReservationDto } from 'src/aplication/dtos/app/reservation/reservation.dto';
import { ReservationActionDto } from 'src/aplication/dtos/app/reservation/reservationaction.dto';
import { ReservationsUseCase } from 'src/aplication/use-cases/app/reservations/reservations.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';

@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsUseCase: ReservationsUseCase) { }

  @Get()
  async findAll() {
    return 'Reservations';
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post()
  async reservation(
    @CurrentAccount() account: any,
    @Body() data: CreateReservationDto,
  ) {
    return this.reservationsUseCase.reservation(account.id, data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('client/:id')
  async reservationClient(
    @CurrentAccount() account: any,
    @Param('id') idClient: string,
  ) {
    return this.reservationsUseCase.reservationClientById(account.id, idClient);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('all/client')
  async reservationClientall(@CurrentAccount() account: any) {
    return this.reservationsUseCase.reservationClientall(account.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiOperation({ summary: 'Aceptar o rechazar una reserva' })
  @ApiBody({ type: ReservationActionDto })
  @Post('action')
  async reservationAction(
    @CurrentAccount() account: any,
    @Body() data: ReservationActionDto,
  ) {
    return this.reservationsUseCase.reservationAction(account.id, data);
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiOperation({ summary: 'El conductor va en camino a recoger' })
  @ApiBody({ type: GoingtopickupDto })
  @Post('going/to/pickup')
  async goingtopickup(
    @CurrentAccount() account: any,
    @Body() data: GoingtopickupDto,
  ) {
    return this.reservationsUseCase.goingtopickup(account.id, data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiOperation({ summary: 'Confirmar que el pasajero ya fue recogido' })
  @ApiBody({ type: PickedUpDto })
  @Post('picked/up')
  async pickedUp(@CurrentAccount() account: any, @Body() data: PickedUpDto) {
    return this.reservationsUseCase.pickedUp(account.id, data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get(':id/status')
  async reservationStatus(
    @CurrentAccount() account: any,
    @Param('id') id: string,
  ) {
    return this.reservationsUseCase.getPassengerReservationStatus(account.id, id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('pending')
  async reservationPending(@CurrentAccount() account: any) {
    return this.reservationsUseCase.reservationPending(account.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('currentsTrip')
  async CurrentsTrip(@CurrentAccount() account: any) {
    return this.reservationsUseCase.CurrentsTrip(account.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiBody({ type: RatingDto })
  @Patch('rating')
  async RatingReservation(
    @CurrentAccount() account: any,
    @Body() data: RatingDto,
  ) {
    console.log('datas recibidas', data);
    return this.reservationsUseCase.RatingReservation(account.id, data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('report')
  async reportReservation(@CurrentAccount() account: any, @Body() data: ReportDto) {
    return this.reservationsUseCase.reportReservation(account.id, data)
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  async reportbyReservation(@CurrentAccount() account: any, @Body() id: string) {
    return this.reservationsUseCase.reportbyReservation(account.id, id)
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('notice/driver/point/:id')
  async noticeDriverPoint(@CurrentAccount() account: any, @Param('id') id: string,) {
    return this.reservationsUseCase.noticeDriverPoint(account.id, id)
  }
}
export type ReportDto = {
  id: string,
  message: string
}

export type NoticeDriverPointDto = {
  id: string
}