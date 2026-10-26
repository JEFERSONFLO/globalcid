import { CreateReservationDto } from 'src/aplication/dtos/app/reservation/reservation.dto';

export const RESERVATIONS_REPOSITORY = 'RESERVATIONS_REPOSITORY';
export interface ReservationsRepository {
  reservationClientall(query: any): Promise<any>;
  reservation(accountId, data: CreateReservationDto): Promise<any>;
  reservationClientById(accountId, idClient): Promise<any>;
}
