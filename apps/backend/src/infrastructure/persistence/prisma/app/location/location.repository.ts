import {
  Injectable
} from '@nestjs/common';

import {
  LocationInterface,
  LocationValidationInterface,
} from 'src/aplication/interfaces/location.interface';
import { LocationRepository } from 'src/domain/repositories/app/location/location.repository';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaLocationRepository implements LocationRepository {

  async radiusmeters() {



  }

  async locationUser(accountId: string, data: LocationValidationInterface) {
    const driver = await prisma.driverProfile.findUnique({
      where: { id: data.driverId },
      select: {
        user: {
          select: {
            longitude: true,
            latitude: true,
          },
        },
      },
    });

    const client = await prisma.user.findFirst({
      where: { account_id: accountId },
      select: {
        longitude: true,
        latitude: true,
      },
    });

    if (
      driver?.user?.longitude == null ||
      driver?.user?.latitude == null ||
      client?.longitude == null ||
      client?.latitude == null
    ) {
      return {
        isInRange: false,
        distance: null,
        message: 'No se pudo hacer la validación',
      };
    }

    const result = await prisma.$queryRaw<
      Array<{ distance: number }>
    >`
      SELECT (
        6371000 * acos(
          cos(radians(${client.latitude}))
          * cos(radians(${driver.user.latitude}))
          * cos(radians(${driver.user.longitude}) - radians(${client.longitude}))
          + sin(radians(${client.latitude}))
          * sin(radians(${driver.user.latitude}))
        )
      ) AS distance
    `;

    const company = await prisma.driverConfig.findUnique({
      where: { id: 1 },
      select: { RADIUS_METERS: true },
    });

    const distance = result[0]?.distance ?? 0;
    const radius = company?.RADIUS_METERS ?? 0;

    return {
      isInRange: distance <= radius,
      distance: this.formatDistance(distance),
      message: 'Validación exitosa',
    };
  }

  private formatDistance(meters: number): string {
    if (meters < 1000) return `${meters.toFixed(0)} m`;
    return `${(meters / 1000).toFixed(2)} km`;
  }


  /*  private formatDistance(meters: number): string {
     if (meters < 1000) {
       return `${meters.toFixed(0)} m`;
     }
     return `${(meters / 1000).toFixed(2)} km`;
   } */
  async myLocation(id: string, data: LocationInterface): Promise<any> { }
}
/* 13.714226, -76.220186

*/
/*  async locationUser(data: LocationInterface): Promise<{
   isInRange: boolean;
   distance: number;
 }> {
   const result = await this.prisma.$queryRawUnsafe<
     Array<{ distance: number }>
   >(
     `
     SELECT ST_Distance_Sphere(
       POINT(?, ?),
       POINT(?, ?)
     ) AS distance
     `,
     data.longitude,
     data.latitude,
     this.LOCAL_LNG,
     this.LOCAL_LAT,
   );
 
   const distance = result[0]?.distance || 0;
   const isInRange = distance <= this.RADIUS_METERS;
 
   return {
     isInRange,
     distance: parseFloat(distance.toFixed(2)),
   };
 }
*/
/* -13.675741, -76.155736 */
/*   private readonly LOCAL_LAT = -13.675741;
  private readonly LOCAL_LNG = -76.155736; */
