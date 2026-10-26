jest.mock('src/infrastructure/firebase/firebase.service', () => ({
  FirebaseService: class FirebaseService {},
}));

import { RegisterDriverAccountController } from './register-driver-account.controller';

describe('RegisterDriverAccountController authenticated ownership', () => {
  const createSubject = () => {
    const useCase = {
      createVehicle: jest.fn(async data => data),
      registerSeatsVehicle: jest.fn(async data => data),
      registerSeatsVehicleV2: jest.fn(async data => data),
      registerRoutesDriver: jest.fn(async data => data),
      createProfileDriverAccount: jest.fn(),
      faceGallery: jest.fn(),
      uploadDocumentVehicle: jest.fn(),
      addGalleryPhotos: jest.fn(),
    };
    return {
      controller: new RegisterDriverAccountController(useCase as any),
      useCase,
    };
  };

  it.each([
    ['createVehicle', 'createVehicle'],
    ['registerSeatsVehicle', 'registerSeatsVehicle'],
    ['registerSeatsVehicleV2', 'registerSeatsVehicleV2'],
    ['registerRoutesDriver', 'registerRoutesDriver'],
  ] as const)(
    '%s delegates an immutable DTO owned by the authenticated account',
    async (controllerMethod, useCaseMethod) => {
      const { controller, useCase } = createSubject();
      const data = { driverId: 'spoofed-account', routerId: [] } as any;

      await (controller[controllerMethod] as any)(data, { id: 'account-1' });

      expect(data.driverId).toBe('spoofed-account');
      expect(useCase[useCaseMethod]).toHaveBeenCalledWith(
        expect.objectContaining({ driverId: 'account-1' }),
      );
    },
  );

  it('passes the avatar file and authenticated ID to the use case', async () => {
    const { controller, useCase } = createSubject();
    const file = { filename: 'temporary' } as Express.Multer.File;
    const data = { alias: 'Ruta Norte' } as any;

    await controller.createProfileDriverAccount(file, data, { id: 'account-1' });

    expect(useCase.createProfileDriverAccount).toHaveBeenCalledWith(data, file, 'account-1');
  });
});
