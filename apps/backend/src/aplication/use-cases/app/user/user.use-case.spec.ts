jest.mock('src/infrastructure/firebase/firebase.service', () => ({
  FirebaseService: class FirebaseService {},
}));

import { UserUseCase } from './user.use-case';

describe('UserUseCase avatar upload', () => {
  const avatarFile = {
    mimetype: 'image/png',
    originalname: 'profile.png',
    filename: 'temporary-profile',
    path: 'tmp/temporary-profile',
  } as Express.Multer.File;

  const createSubject = () => {
    const repository = {
      findUpdateByAccountId: jest.fn(async (_accountId, data) => data),
    };
    const fileUploadService = {
      uploadGeneric: jest.fn(),
    };
    const useCase = new UserUseCase(
      repository as any,
      fileUploadService as any,
    );

    return { useCase, repository, fileUploadService };
  };

  it('uploads an avatar and persists its public URL', async () => {
    const { useCase, repository, fileUploadService } = createSubject();
    fileUploadService.uploadGeneric.mockResolvedValue(
      'https://files.test/user-123/avatar.png',
    );
    const data = { first_name: 'Ana' };

    await useCase.updateMe('user-123', data, avatarFile);

    const options = fileUploadService.uploadGeneric.mock.calls[0][1];
    expect(options).toEqual(
      expect.objectContaining({
        mimetypesAllowed: [
          'image/jpeg',
          'image/jpg',
          'image/png',
          'image/webp',
          'image/heic',
          'image/heif',
        ],
        remotePath: '/Files/user-123/Avatar',
        visibility: 'public',
      }),
    );
    expect(options.fileNameGenerator(avatarFile)).toMatch(
      /^avatar-\d+\.png$/,
    );
    expect(repository.findUpdateByAccountId).toHaveBeenCalledWith(
      'user-123',
      expect.objectContaining({
        first_name: 'Ana',
        avatar: 'https://files.test/user-123/avatar.png',
      }),
    );
  });

  it('updates user data without uploading when no avatar is provided', async () => {
    const { useCase, repository, fileUploadService } = createSubject();
    const data = { first_name: 'Ana' };

    await useCase.updateMe('user-123', data);

    expect(fileUploadService.uploadGeneric).not.toHaveBeenCalled();
    expect(repository.findUpdateByAccountId).toHaveBeenCalledWith(
      'user-123',
      data,
    );
  });
});
