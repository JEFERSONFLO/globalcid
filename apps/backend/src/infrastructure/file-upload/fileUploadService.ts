import * as fs from 'fs';
import { Injectable, BadRequestException } from '@nestjs/common';
import { SftpService } from 'src/infrastructure/Ftp/ftp.service';
import * as path from 'path';
import { ObjectStorageService } from '../object-storage/object-storage.service';
import { StorageVisibility } from '../object-storage/object-storage.types';
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/heic': '.heic',
  'image/heif': '.heif',
};
@Injectable()
export class FileUploadService {
  constructor(
    private readonly objectStorage: ObjectStorageService,
    private readonly legacySftp: SftpService,
  ) {}

  async removeUploadedFile(remotePath: string, publicUrl: string): Promise<void> {
    if (publicUrl.startsWith('s3://')) {
      await this.objectStorage.deleteLocator(publicUrl);
      return;
    }

    const filename = path.posix.basename(new URL(publicUrl).pathname);
    await this.legacySftp.deleteFile(remotePath, filename);
  }

  async uploadGeneric(
    file: Express.Multer.File,
    options: {
      mimetypesAllowed: string[];
      remotePath: string;
      visibility: StorageVisibility;
      fileNameGenerator?: (file: Express.Multer.File, validatedExtension?: string) => string;
    },
  ): Promise<string> {
    if (!file) {
      throw new BadRequestException('No se recibió archivo');
    }

    const tempPath = file.path;
    let uploadStream: fs.ReadStream | undefined;

    try {
      if (!options.mimetypesAllowed.includes(file.mimetype)) {
        throw new BadRequestException(
          `Tipo de archivo no permitido: ${file.mimetype}`,
        );
      }

      const validatedExtension = IMAGE_EXTENSIONS[file.mimetype];
      const generatedFileName = options.fileNameGenerator
        ? options.fileNameGenerator(file, validatedExtension)
        : validatedExtension
          ? `${path.parse(file.filename).name}${validatedExtension}`
          : file.filename;
      const safeFileName = path.posix.basename(
        generatedFileName.replace(/\\/g, '/'),
      );
      if (!safeFileName || safeFileName !== generatedFileName) {
        throw new BadRequestException('Nombre de archivo inválido');
      }
      const finalFileName = validatedExtension
        ? `${path.parse(safeFileName).name}${validatedExtension}`
        : safeFileName;
      const key = this.buildObjectKey(options.remotePath, finalFileName);
      uploadStream = fs.createReadStream(tempPath);

      return await this.objectStorage.putObject({
        body: uploadStream,
        key,
        contentType: file.mimetype,
        visibility: options.visibility,
      });
    } catch (err) {
      if (err instanceof BadRequestException) throw err;
      console.error('Error subiendo archivo:', err);
      throw new BadRequestException('No se pudo subir el archivo');
    } finally {
      if (uploadStream) {
        uploadStream.destroy();
        if (!uploadStream.closed) {
          await new Promise<void>(resolve => uploadStream!.once('close', resolve));
        }
      }
      try {
        await fs.promises.unlink(tempPath);
      } catch (err: unknown) {
        // EPERM y ENOENT son esperables bajo carga en Windows
        const code = (err as NodeJS.ErrnoException).code;
        if (code !== 'EPERM' && code !== 'ENOENT') {
          console.error('Error al eliminar archivo temporal:', err);
        }
      }
    }
  }
  // ----------------------------
  // NUEVO: subir desde buffer
  // ----------------------------
  async uploadBuffer(
    buffer: Buffer,
    options: {
      mimetype: string;
      remotePath: string;
      visibility: StorageVisibility;
      originalName: string;
      fileNameGenerator?: (originalName: string) => string;
    },
  ): Promise<{ locator: string }> {
    if (!buffer || !Buffer.isBuffer(buffer)) {
      throw new BadRequestException('Buffer inválido');
    }

    const finalFileName = options.fileNameGenerator
      ? options.fileNameGenerator(options.originalName)
      : options.originalName;

    try {
      const locator = await this.objectStorage.putObject({
        body: buffer,
        key: this.buildObjectKey(options.remotePath, finalFileName),
        contentType: options.mimetype,
        visibility: options.visibility,
      });
      return { locator };
    } catch (err) {
      console.error('Error subiendo buffer:', err);
      throw new BadRequestException('No se pudo subir el archivo');
    }
  }
  async uploadDriverFace(type: string, driverId: string, file: Express.Multer.File) {
    return this.uploadGeneric(file, {
      mimetypesAllowed: [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'image/heic',
        'image/heif',
      ],
      remotePath: `/Files/${driverId}/Driver/DriverFace/`,
      visibility: 'private',
      fileNameGenerator: (f, validatedExtension) => {
        const timestamp = Date.now();
        const originalName = f.originalname || f.filename || 'file.png';
        const ext = validatedExtension || path.extname(originalName) || '.png';
        return `${type}-face-${timestamp}${ext}`;
      },
    });
  }

  async uploadDocumentVehicle(type: string, driverId: string, file: Express.Multer.File) {
    return this.uploadGeneric(file, {
      mimetypesAllowed: [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'image/heic',
        'image/heif',
      ],
      remotePath: `/Files/${driverId}/Driver/Vehicles/Documents/`,
      visibility: 'private',

      fileNameGenerator: (f, validatedExtension) => {
        const timestamp = Date.now();
        const originalName = f.originalname || f.filename || 'file.png';
        const ext = validatedExtension || path.extname(originalName) || '.png';
        return `${type}-document-${timestamp}${ext}`;
      },
    });
  }
  async uploadAvatarDriver(driverId: string, file: Express.Multer.File) {
    return this.uploadGeneric(file, {
      mimetypesAllowed: [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'image/heic',
        'image/heif',
      ],
      remotePath: `/Files/${driverId}/Driver/Avatar/`,
      visibility: 'public',

      fileNameGenerator: (f, validatedExtension) => {
        const timestamp = Date.now();
        const originalName = f.originalname || f.filename || 'file.png';
        const ext = validatedExtension || path.extname(originalName) || '.png';
        return `avatar-${timestamp}${ext}`;
      },
    });
  }
  async uploadAvatar(userId: string, file: Express.Multer.File) {
    const result = await this.uploadGeneric(file, {
      mimetypesAllowed: [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'image/heic',
        'image/heif',
      ],
      remotePath: `/Files/${userId}/Avatar`, // solo hasta Avatar
      visibility: 'public',
      fileNameGenerator: (f, validatedExtension) => {
        const timestamp = Date.now();
        const originalName = f.originalname || f.filename || 'file.png';
        const ext = validatedExtension || path.extname(originalName) || '.png';
        return `avatar-${timestamp}${ext}`;
      },
    });

    console.log('Upload result:', result);
    return result;
  }

  async uploadGalleryVehicles(userId: string, file: Express.Multer.File) {
    return this.uploadGeneric(file, {
      mimetypesAllowed: [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'image/heic',
        'image/heif',
      ],
      remotePath: `/Files/${userId}/Driver/Vehicles/Photos`,
      visibility: 'public',

      fileNameGenerator: (f, validatedExtension) => {
        const timestamp = Date.now();
        const originalName = f.originalname || f.filename || 'file.png';
        const ext = validatedExtension || path.extname(originalName) || '.png';
        return `vahicle-${timestamp}${ext}`;
      },
    });
  }

  async uploadApk(
    file: Express.Multer.File,
    version: string,
    customName?: string,
  ): Promise<string> {
    return this.uploadGeneric(file, {
      mimetypesAllowed: [
        'application/vnd.android.package-archive',
        'application/octet-stream',
        'application/x-java-archive',
        'application/zip',
      ],
      remotePath: `/comapny/Apk/`,
      visibility: 'public',

      fileNameGenerator: f => {
        const baseName = customName
          ? customName.replace(/\.apk$/i, '') // quitar ".apk" si viene
          : (f.originalname || f.filename || 'app').replace(/\.apk$/i, '');
        return `${baseName}-${version}.apk`;
      },
    });
  }

  private buildObjectKey(remotePath: string, fileName: string): string {
    const normalizedPath = remotePath.replace(/\\/g, '/').replace(/^\/+/, '');
    return path.posix.join(normalizedPath, fileName);
  }
}
