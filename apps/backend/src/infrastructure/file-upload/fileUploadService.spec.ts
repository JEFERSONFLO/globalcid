import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { FileUploadService } from './fileUploadService';

describe('FileUploadService with object storage', () => {
  const options = {
    mimetypesAllowed: ['image/png'],
    remotePath: '/Files/User/account-1/Driver/Avatar/',
    visibility: 'public' as const,
  };

  const temporaryRoots: string[] = [];

  const createFile = () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'file-upload-'));
    temporaryRoots.push(root);
    const temporaryPath = path.join(root, 'temporary-file');
    fs.writeFileSync(temporaryPath, 'image');
    return {
      mimetype: 'image/png',
      originalname: 'avatar.html',
      filename: 'temporary-file',
      path: temporaryPath,
    } as Express.Multer.File;
  };

  const createObjectStorage = () => ({
    putObject: jest.fn(async ({ body, key, visibility }) => {
      for await (const _chunk of body) {
        // Consume the real stream before uploadGeneric removes its source file.
      }
      const bucket =
        visibility === 'private' ? 'globalcid-private' : 'globalcid-public';
      return `s3://${bucket}/${key}`;
    }),
    deleteLocator: jest.fn().mockResolvedValue(undefined),
  });

  const createLegacySftp = () => ({
    deleteFile: jest.fn().mockResolvedValue(undefined),
  });

  afterEach(() => {
    jest.restoreAllMocks();
    for (const root of temporaryRoots.splice(0)) {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it('stores an accepted image under a MIME-derived extension', async () => {
    const objectStorage = createObjectStorage();
    const service = new FileUploadService(
      objectStorage as any,
      createLegacySftp() as any,
    );

    await expect(service.uploadGeneric(createFile(), options)).resolves.toBe(
      's3://globalcid-public/Files/User/account-1/Driver/Avatar/temporary-file.png',
    );
    expect(objectStorage.putObject).toHaveBeenCalledWith(
      expect.objectContaining({
        key: 'Files/User/account-1/Driver/Avatar/temporary-file.png',
        contentType: 'image/png',
        visibility: 'public',
      }),
    );
  });

  it('overrides an unsafe custom image extension with the MIME extension', async () => {
    const objectStorage = createObjectStorage();
    const service = new FileUploadService(
      objectStorage as any,
      createLegacySftp() as any,
    );

    await service.uploadGeneric(createFile(), {
      ...options,
      fileNameGenerator: () => 'avatar.html',
    });

    expect(objectStorage.putObject).toHaveBeenCalledWith(
      expect.objectContaining({
        key: 'Files/User/account-1/Driver/Avatar/avatar.png',
        contentType: 'image/png',
      }),
    );
  });

  it('removes the temporary file after a successful upload', async () => {
    const service = new FileUploadService(
      createObjectStorage() as any,
      createLegacySftp() as any,
    );
    const file = createFile();

    await service.uploadGeneric(file, options);

    expect(fs.existsSync(file.path)).toBe(false);
  });

  it('removes the temporary file when object storage rejects', async () => {
    const objectStorage = createObjectStorage();
    objectStorage.putObject.mockRejectedValueOnce(new Error('MinIO unavailable'));
    const service = new FileUploadService(
      objectStorage as any,
      createLegacySftp() as any,
    );
    const file = createFile();

    await expect(service.uploadGeneric(file, options)).rejects.toThrow(
      'No se pudo subir el archivo',
    );
    expect(fs.existsSync(file.path)).toBe(false);
  });

  it('removes the temporary file when its MIME type is rejected', async () => {
    const objectStorage = createObjectStorage();
    const service = new FileUploadService(
      objectStorage as any,
      createLegacySftp() as any,
    );
    const file = createFile();
    file.mimetype = 'text/html';

    await expect(service.uploadGeneric(file, options)).rejects.toThrow(
      'Tipo de archivo no permitido: text/html',
    );
    expect(fs.existsSync(file.path)).toBe(false);
    expect(objectStorage.putObject).not.toHaveBeenCalled();
  });

  it('deletes a new S3 locator through object storage', async () => {
    const objectStorage = createObjectStorage();
    const legacySftp = createLegacySftp();
    const service = new FileUploadService(
      objectStorage as any,
      legacySftp as any,
    );
    const locator = 's3://globalcid-public/Files/User/avatar.png';

    await service.removeUploadedFile('/ignored/', locator);

    expect(objectStorage.deleteLocator).toHaveBeenCalledWith(locator);
    expect(legacySftp.deleteFile).not.toHaveBeenCalled();
  });

  it('keeps deletion compatibility for an old HTTP URL', async () => {
    const objectStorage = createObjectStorage();
    const legacySftp = createLegacySftp();
    const service = new FileUploadService(
      objectStorage as any,
      legacySftp as any,
    );

    await service.removeUploadedFile(
      '/Files/User/account-1/Driver/Avatar/',
      'https://globalcid.vynacode.com/uploads/Files/User/account-1/Driver/Avatar/avatar.png',
    );

    expect(legacySftp.deleteFile).toHaveBeenCalledWith(
      '/Files/User/account-1/Driver/Avatar/',
      'avatar.png',
    );
    expect(objectStorage.deleteLocator).not.toHaveBeenCalled();
  });
});
