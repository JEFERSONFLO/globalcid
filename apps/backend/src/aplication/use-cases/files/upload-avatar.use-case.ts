import { Injectable } from '@nestjs/common';
import { FileUploadService } from 'src/infrastructure/file-upload/fileUploadService';

export interface UploadResult {
  filename: string;
  path: string;
}

@Injectable()
export class UploadAvatarUseCase {
  constructor(private readonly fileUploadService: FileUploadService) {}

  async execute(file: Express.Multer.File): Promise<UploadResult> {
    if (!file) throw new Error('Archivo no recibido');

    const filename = `${Date.now()}-${file.originalname}`;
    const locator = await this.fileUploadService.uploadGeneric(file, {
      mimetypesAllowed: [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'image/heic',
        'image/heif',
      ],
      remotePath: '/avatars',
      visibility: 'public',
      fileNameGenerator: () => filename,
    });

    return { filename, path: locator };
  }
}
