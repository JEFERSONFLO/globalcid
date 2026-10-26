jest.mock('src/infrastructure/firebase/firebase.service', () => ({
  FirebaseService: class FirebaseService {},
}));

import { BadRequestException } from '@nestjs/common';
import { RegisterDriverAccountUseCase } from './register-driver-account.use-case';

describe('RegisterDriverAccountUseCase image uploads', () => {
  const accountId = 'account-123';
  const file = {
    mimetype: 'image/png',
    originalname: 'photo.png',
    filename: 'temporary-file',
    path: 'tmp/temporary-file',
  } as Express.Multer.File;

  const createSubject = () => {
    const repository = {
      createProfileDriverAccount: jest.fn(async data => data),
      faceGallery: jest.fn(async data => data),
      uploadDocumentVehicle: jest.fn(async data => data),
      addGalleryPhotos: jest.fn(async data => data),
    };
    const fileUploadService = {
      uploadGeneric: jest.fn(),
      removeUploadedFile: jest.fn(),
    };

    const useCase = new RegisterDriverAccountUseCase(repository as any, fileUploadService as any);

    return { useCase, repository, fileUploadService };
  };

  it('uploads the driver avatar and persists the authenticated account id', async () => {
    const { useCase, repository, fileUploadService } = createSubject();
    fileUploadService.uploadGeneric.mockResolvedValue('https://files.test/account-123/avatar.png');
    const data = { iduser: 'spoofed-id' } as any;

    await useCase.createProfileDriverAccount(data, file, accountId);

    expect(fileUploadService.uploadGeneric).toHaveBeenCalledWith(
      file,
      expect.objectContaining({
        remotePath: '/Files/User/account-123/Driver/Avatar/',
        visibility: 'public',
      }),
    );
    expect(repository.createProfileDriverAccount).toHaveBeenCalledWith(
      expect.objectContaining({
        iduser: accountId,
        avatar: 'https://files.test/account-123/avatar.png',
      }),
    );
  });

  it('uploads a face photo and persists its public URL', async () => {
    const { useCase, repository, fileUploadService } = createSubject();
    fileUploadService.uploadGeneric.mockResolvedValue(
      'https://files.test/account-123/front-face.png',
    );
    const data = { driverId: 'spoofed-id', type: 'front' } as any;

    await useCase.faceGallery(data, file, accountId);

    const options = fileUploadService.uploadGeneric.mock.calls[0][1];
    expect(options.remotePath).toBe('/Files/User/account-123/Driver/DriverFace/');
    expect(options.fileNameGenerator(file, '.png')).toMatch(/^front-face-\d+\.png$/);
    expect(repository.faceGallery).toHaveBeenCalledWith(
      expect.objectContaining({
        driverId: accountId,
        url: 'https://files.test/account-123/front-face.png',
      }),
    );
  });

  it('uploads a vehicle document and persists its public URL', async () => {
    const { useCase, repository, fileUploadService } = createSubject();
    fileUploadService.uploadGeneric.mockResolvedValue(
      'https://files.test/account-123/registration-document.png',
    );
    const data = {
      driverId: 'spoofed-id',
      type: 'registration',
    } as any;

    await useCase.uploadDocumentVehicle(data, file, accountId);

    const options = fileUploadService.uploadGeneric.mock.calls[0][1];
    expect(options.remotePath).toBe('/Files/User/account-123/Driver/Vehicles/Documents/');
    expect(options.fileNameGenerator(file, '.png')).toMatch(/^registration-document-\d+\.png$/);
    expect(repository.uploadDocumentVehicle).toHaveBeenCalledWith(
      expect.objectContaining({
        driverId: accountId,
        fileUrl: 'https://files.test/account-123/registration-document.png',
      }),
    );
  });

  it('uploads a vehicle gallery photo and persists its public URL', async () => {
    const { useCase, repository, fileUploadService } = createSubject();
    fileUploadService.uploadGeneric.mockResolvedValue('https://files.test/account-123/vehicle.png');
    const data = { driverId: 'spoofed-id' } as any;

    await useCase.addGalleryPhotos(data, file, accountId);

    const options = fileUploadService.uploadGeneric.mock.calls[0][1];
    expect(options.remotePath).toBe('/Files/User/account-123/Driver/Vehicles/Photos/');
    expect(options.fileNameGenerator(file, '.png')).toMatch(/^vahicle-\d+\.png$/);
    expect(repository.addGalleryPhotos).toHaveBeenCalledWith(
      expect.objectContaining({
        driverId: accountId,
        url: 'https://files.test/account-123/vehicle.png',
      }),
    );
  });

  it('rejects an image operation when no file was provided', async () => {
    const { useCase, fileUploadService } = createSubject();

    await expect(
      useCase.faceGallery({ type: 'front' } as any, undefined as any, accountId),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(fileUploadService.uploadGeneric).not.toHaveBeenCalled();
  });

  it('removes an uploaded avatar when profile persistence fails', async () => {
    const { useCase, repository, fileUploadService } = createSubject();
    const uploadedUrl =
      's3://globalcid-public/Files/User/account-123/Driver/Avatar/avatar.png';
    const persistenceError = new Error('database unavailable');
    fileUploadService.uploadGeneric.mockResolvedValue(uploadedUrl);
    repository.createProfileDriverAccount.mockRejectedValue(persistenceError);

    await expect(
      useCase.createProfileDriverAccount({ alias: 'driver' } as any, file, accountId),
    ).rejects.toBe(persistenceError);
    expect(fileUploadService.removeUploadedFile).toHaveBeenCalledWith(
      '/Files/User/account-123/Driver/Avatar/',
      uploadedUrl,
    );
  });
});
