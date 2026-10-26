import 'dotenv/config';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';
import { ObjectStorageService } from '../object-storage/object-storage.service';
import { FileUploadService } from './fileUploadService';

const describeMinio =
  process.env.RUN_MINIO_INTEGRATION === '1' ? describe : describe.skip;

describeMinio('FileUploadService MinIO integration', () => {
  let temporaryRoot: string;
  let objectStorage: ObjectStorageService;
  let service: FileUploadService;

  beforeAll(() => {
    temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'globalcid-minio-'));
    objectStorage = new ObjectStorageService(new ConfigService(process.env));
    service = new FileUploadService(objectStorage, {
      deleteFile: jest.fn(),
    } as any);
  });

  afterAll(() => {
    fs.rmSync(temporaryRoot, { recursive: true, force: true });
  });

  const createFile = (name: string): Express.Multer.File => {
    const temporaryPath = path.join(temporaryRoot, name);
    fs.writeFileSync(temporaryPath, Buffer.from([0x89, 0x50, 0x4e, 0x47]));
    return {
      mimetype: 'image/png',
      originalname: `${name}.png`,
      filename: name,
      path: temporaryPath,
    } as Express.Multer.File;
  };

  it('uploads, resolves, and deletes public and private objects', async () => {
    const suffix = `${Date.now()}-${process.pid}`;
    const locators: string[] = [];

    try {
      const publicLocator = await service.uploadGeneric(
        createFile(`public-${suffix}`),
        {
          mimetypesAllowed: ['image/png'],
          remotePath: 'integration-tests',
          visibility: 'public',
        },
      );
      locators.push(publicLocator);

      const privateLocator = await service.uploadGeneric(
        createFile(`private-${suffix}`),
        {
          mimetypesAllowed: ['image/png'],
          remotePath: 'integration-tests',
          visibility: 'private',
        },
      );
      locators.push(privateLocator);

      expect(publicLocator).toMatch(
        /^s3:\/\/globalcid-public\/integration-tests\//,
      );
      expect(privateLocator).toMatch(
        /^s3:\/\/globalcid-private\/integration-tests\//,
      );

      const publicUrl = new URL(
        await objectStorage.resolveLocator(publicLocator),
      );
      const privateUrl = new URL(
        await objectStorage.resolveLocator(privateLocator),
      );
      expect(publicUrl.search).toBe('');
      expect(privateUrl.searchParams.has('X-Amz-Signature')).toBe(true);
    } finally {
      await Promise.all(
        locators.map(locator => objectStorage.deleteLocator(locator)),
      );
    }
  }, 30_000);
});
