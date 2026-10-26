jest.mock('src/lib/prisma', () => ({ prisma: {} }));

import { GUARDS_METADATA } from '@nestjs/common/constants';
import { PERMISSION_KEY } from 'src/presentation/rest/common/decorators/panelbus/require-permission.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';
import { CompanyTerminalPermissionGuard } from 'src/presentation/rest/common/guards/pabelbus/company-terminal-permission.guard';
import { PanelBusTerminalController } from './terminal.controller';

it('el cambio de estado exige sesión Bus y update_terminals', () => {
  const action = PanelBusTerminalController.prototype.changeTerminalStatus;
  expect(Reflect.getMetadata(PERMISSION_KEY, action)).toBe('update_terminals');
  expect(Reflect.getMetadata(GUARDS_METADATA, action)).toEqual([
    AdmincompanyTenantJwtGuard, CompanyTerminalPermissionGuard,
  ]);
});
