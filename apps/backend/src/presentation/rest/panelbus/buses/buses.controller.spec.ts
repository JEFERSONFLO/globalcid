jest.mock('src/lib/prisma', () => ({ prisma: {} }));

import { GUARDS_METADATA } from '@nestjs/common/constants';
import { PERMISSION_KEY } from 'src/presentation/rest/common/decorators/panelbus/require-permission.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { CompanyBusPermissionGuard } from 'src/presentation/rest/common/guards/pabelbus/company-bus-permission.guard';
import { PanelBusesController } from './buses.controller';
import { SubjecttocompanyController } from '../companytenant/subjectToCompany/subject.to.company.controller';

describe('Buses Bus — autorizacion por endpoint', () => {
  it.each([
    ['listBuses', 'view_buses'],
    ['createBus', 'create_buses'],
    ['editBus', 'update_buses'],
    ['deleteBus', 'change_status_buses'],
    ['setBusStatus', 'change_status_buses'],
    ['createBusService', 'manage_bus_services'],
    ['deleteBusService', 'manage_bus_services'],
  ])('%s requiere sesion Bus y %s', (method, key) => {
    const handler = PanelBusesController.prototype[method as keyof PanelBusesController];
    expect(Reflect.getMetadata(PERMISSION_KEY, handler)).toBe(key);
    expect(Reflect.getMetadata(GUARDS_METADATA, handler)).toEqual([
      AdmincompanyTenantJwtGuard, CompanyBusPermissionGuard,
    ]);
  });

  it.each([
    ['createService', 'manage_bus_services'],
    ['listBuses', 'view_buses'],
  ])('la ruta alternativa %s requiere %s', (method, key) => {
    const handler = SubjecttocompanyController.prototype[method as keyof SubjecttocompanyController];
    expect(Reflect.getMetadata(PERMISSION_KEY, handler)).toBe(key);
    expect(Reflect.getMetadata(GUARDS_METADATA, handler)).toEqual([
      AdmincompanyTenantJwtGuard, CompanyBusPermissionGuard,
    ]);
  });
});
