jest.mock('src/lib/prisma', () => ({ prisma: {} }));

import { GUARDS_METADATA } from '@nestjs/common/constants';
import { PERMISSION_KEY } from 'src/presentation/rest/common/decorators/panelbus/require-permission.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { CompanyTerminalPermissionGuard } from 'src/presentation/rest/common/guards/pabelbus/company-terminal-permission.guard';
import { PanelBusTerminalController } from './terminal.controller';

describe('Terminales Bus — guard de autorización por operación', () => {
  it.each([
    ['createterminal', 'create_terminals'],
    ['updateTerminal', 'update_terminals'],
    ['deleteTerminal', 'delete_terminals'],
  ])('%s requiere sesión Bus y permiso %s', (method, key) => {
    const handler = PanelBusTerminalController.prototype[method as keyof PanelBusTerminalController];
    expect(Reflect.getMetadata(PERMISSION_KEY, handler)).toBe(key);
    expect(Reflect.getMetadata(GUARDS_METADATA, handler)).toEqual([
      AdmincompanyTenantJwtGuard, CompanyTerminalPermissionGuard,
    ]);
  });

  it('la lectura conserva su guard de sesión y su ruta existentes', () => {
    const handler = PanelBusTerminalController.prototype.terminales;
    expect(Reflect.getMetadata(GUARDS_METADATA, handler)).toEqual([AdmincompanyTenantJwtGuard]);
  });
});
