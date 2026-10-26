// application/validators/reservation.validator.ts
import { ForbiddenException } from '@nestjs/common';
import { DriverProfile, DriverStatus, Status }  from 'generated/prisma/client';

export class ReservationValidator {
  static validateUserStatus(status: Status | undefined) {
    if (status === 'Suspended' || status === 'Deleted') {
      throw new ForbiddenException(
        'El usuario se encuentra suspendido o su cuenta está dada de baja. Contacte soporte.',
      );
    }
  }
  static validateUserData(userData: any) {
    if (!userData) {
      throw new ForbiddenException(
        'No se encontró el usuario asociado a la cuenta.',
      );
    }
  }

  static validateScore(
    score: number | null | undefined,
    role: 'pasajero' | 'conductor',
  ) {
    if (typeof score !== 'number') return;
    let stars =
      score <= 10 ? 2 : Math.round(((Math.min(score, 100) - 10) / 90) * 2 + 3);

    if (stars === 2) {
      throw new ForbiddenException(
        `El ${role} tiene una puntuación negativa (2 estrellas) y no puede realizar reservas.`,
      );
    }
  }

  static validateDriverStatus(status: DriverStatus | undefined) {
    if (status !== 'Approved') {
      throw new ForbiddenException(
        'El conductor no está verificado y no puede realizar viajes.',
      );
    }
  }

  static validateSeats(
    requestedSeats: (string | { idSeat: string })[],
    dbSeats: { id: string; isAvailable: boolean }[],
  ): string[] {
    const normalizedSeats = requestedSeats.map((seat) =>
      typeof seat === 'string' ? { idSeat: seat } : seat,
    );
    const requestedIds = normalizedSeats
      .map((seat) => seat.idSeat?.trim())
      .filter(Boolean);
    const dbIds = new Set(dbSeats.map((s) => s.id.trim()));
    const notFound = requestedIds.filter((id) => !dbIds.has(id));
    if (notFound.length > 0) {
      throw new ForbiddenException(
        `Los asientos no existen: ${notFound.join(', ')}`,
      );
    }
    const notAvailable = requestedIds.filter((id) => {
      const seat = dbSeats.find((s) => s.id.trim() === id);
      return seat ? !seat.isAvailable : true;
    });

    if (notAvailable.length > 0) {
      throw new ForbiddenException(
        `Los asientos no están disponibles: ${notAvailable.join(', ')}`,
      );
    }
    return requestedIds;
  }

  // 👉 Validar inputs básicos
  static validateInput(idDriver: string, seats: any[]) {
    if (!idDriver) {
      throw new ForbiddenException('Debe indicar un conductor válido.');
    }
    if (!seats || seats.length === 0) {
      throw new ForbiddenException('Debe seleccionar al menos un asiento.');
    }
  }

  // 👉 Validar conductor y vehículo asociado
  static validateDriverAndVehicle(driver: any) {
    if (!driver) {
      throw new ForbiddenException('El conductor no existe.');
    }
    if (!driver.user?.driverProfile?.vehicles?.length) {
      throw new ForbiddenException(
        'El conductor no tiene un vehículo asignado.',
      );
    }
  }

  // 👉 Validar que el conductor no tenga un viaje en curso
  static validateActiveTrip(activeTrip: any) {
    if (activeTrip && activeTrip.status === 'InProgress') {
      throw new ForbiddenException(
        'El conductor ya tiene un viaje en curso y no puede aceptar nuevas reservas.',
      );
    }
  }

  // 👉 Validar que el pasajero no reserve dos veces el mismo viaje
  static validateDuplicateReservation(existingReservation: any) {
    if (existingReservation) {
      throw new ForbiddenException(
        'Ya tienes una reserva activa en este viaje.',
      );
    }
  }

  static getAvailableFreeTrip(freeTrips: any[]): any | null {
    if (!freeTrips || freeTrips.length === 0) {
      console.log('No hay viaje gratis disponible');
      return null;
    }

    const freeTrip = freeTrips[0];
    console.log('Viaje gratis disponible:', freeTrip.reason);
    return freeTrip;
  }

  static validateDriverAccount(driverAccountId: string | null | undefined) {
    if (!driverAccountId) {
      throw new ForbiddenException(
        'No se encontró la cuenta del conductor para enviar la notificación.',
      );
    }
  }

  static validateFcmToken(token: string | null | undefined) {
    if (!token) {
      throw new ForbiddenException(
        'No se encontró un token FCM activo para enviar la notificación.',
      );
    }
  }
}
