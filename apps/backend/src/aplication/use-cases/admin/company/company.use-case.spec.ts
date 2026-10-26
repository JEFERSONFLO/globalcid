jest.mock('src/infrastructure/firebase/firebase.service', () => ({
  FirebaseService: class FirebaseService {},
}));

import { CompanyUseCase } from './company.use-case';

describe('CompanyUseCase APK upload', () => {
  const apkFile = {
    mimetype: 'application/vnd.android.package-archive',
    originalname: 'reservas.apk',
    filename: 'temporary-apk',
    path: 'tmp/temporary-apk',
  } as Express.Multer.File;

  const createSubject = () => {
    const repository = {
      uploadFile: jest.fn(async (_adminId, data) => ({
        version: data.version,
        apkUrl: data.apkUrl,
      })),
    };
    const firebaseService = {
      sendNotificationToTopic: jest.fn(async () => ({ successCount: 1 })),
    };
    const fileUploadService = {
      uploadGeneric: jest.fn(),
    };
    const useCase = new CompanyUseCase(
      repository as any,
      firebaseService as any,
      fileUploadService as any,
    );

    return {
      useCase,
      repository,
      firebaseService,
      fileUploadService,
    };
  };

  it('uploads an APK and persists its public URL before notifying', async () => {
    const {
      useCase,
      repository,
      firebaseService,
      fileUploadService,
    } = createSubject();
    fileUploadService.uploadGeneric.mockResolvedValue(
      'https://files.test/app-reservas-2.0.0.apk',
    );
    const data = {
      version: '2.0.0',
      apkFileName: 'app-reservas.apk',
    } as any;

    await useCase.uploadFile('admin-123', data, apkFile);

    const options = fileUploadService.uploadGeneric.mock.calls[0][1];
    expect(options).toEqual(
      expect.objectContaining({
        mimetypesAllowed: [
          'application/vnd.android.package-archive',
          'application/octet-stream',
          'application/x-java-archive',
          'application/zip',
        ],
        remotePath: '/comapny/Apk/',
        visibility: 'public',
      }),
    );
    expect(options.fileNameGenerator(apkFile)).toBe(
      'app-reservas-2.0.0.apk',
    );
    expect(repository.uploadFile).toHaveBeenCalledWith(
      'admin-123',
      expect.objectContaining({
        apkUrl: 'https://files.test/app-reservas-2.0.0.apk',
      }),
    );
    expect(firebaseService.sendNotificationToTopic).toHaveBeenCalledTimes(1);
  });

  it('persists and notifies without uploading when no APK is provided', async () => {
    const {
      useCase,
      repository,
      firebaseService,
      fileUploadService,
    } = createSubject();
    const data = { version: '2.0.0' } as any;

    await useCase.uploadFile('admin-123', data);

    expect(fileUploadService.uploadGeneric).not.toHaveBeenCalled();
    expect(repository.uploadFile).toHaveBeenCalledWith('admin-123', data);
    expect(firebaseService.sendNotificationToTopic).toHaveBeenCalledTimes(1);
  });
});
