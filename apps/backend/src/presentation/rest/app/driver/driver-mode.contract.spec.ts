import { GUARDS_METADATA, METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { RequestMethod } from '@nestjs/common';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
import { DriverController } from './driver.controller';

describe('DriverController - modo conductor', () => {
  it('expone GET valid/status protegido por JwtGuard', () => {
    const method = DriverController.prototype.driverValidStatus;

    expect(method).toBeDefined();
    expect(Reflect.getMetadata(PATH_METADATA, method)).toBe('valid/status');
    expect(Reflect.getMetadata(METHOD_METADATA, method)).toBe(RequestMethod.GET);
    expect(Reflect.getMetadata(GUARDS_METADATA, method)).toContain(JwtGuard);
  });

  it('delega la cuenta autenticada al caso de uso existente', async () => {
    const driverValid = jest
      .fn()
      .mockResolvedValue({ status: 'Pending', step: 'FACE_VERIFICATION' });
    const controller = new DriverController({ driverValid } as never);

    await expect(
      controller.driverValidStatus({ id: 'account-1' }),
    ).resolves.toEqual({
      status: 'Pending',
      step: 'FACE_VERIFICATION',
    });
    expect(driverValid).toHaveBeenCalledWith('account-1');
  });
});
