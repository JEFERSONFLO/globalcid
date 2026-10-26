import { UploadAvatarUseCase } from './upload-avatar.use-case';

describe('UploadAvatarUseCase', () => {
  it('stores avatars through FileUploadService and returns the S3 locator', async () => {
    jest.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000);
    const locator = 's3://globalcid-public/avatars/1700000000000-avatar.png';
    const fileUploadService = {
      uploadGeneric: jest.fn().mockResolvedValue(locator),
    };
    const useCase = new UploadAvatarUseCase(fileUploadService as any);
    const file = {
      originalname: 'avatar.png',
    } as Express.Multer.File;

    await expect(useCase.execute(file)).resolves.toEqual({
      filename: '1700000000000-avatar.png',
      path: locator,
    });
    expect(fileUploadService.uploadGeneric).toHaveBeenCalledWith(
      file,
      expect.objectContaining({
        remotePath: '/avatars',
        visibility: 'public',
      }),
    );
    const options = fileUploadService.uploadGeneric.mock.calls[0][1];
    expect(options.fileNameGenerator(file)).toBe(
      '1700000000000-avatar.png',
    );
  });
});
