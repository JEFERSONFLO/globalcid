import { Injectable } from '@nestjs/common';
import * as path from 'path';
import { UserUpdateDto } from 'src/aplication/dtos/app/user/user.update.dto';
import { UserLocationInterface } from 'src/aplication/interfaces/app/user/user.location.interface';
import { FileUploadService } from 'src/infrastructure/file-upload/fileUploadService';
import { PrismaUserRepository } from 'src/infrastructure/persistence/prisma/app/user/user.repository';

const USER_AVATAR_MIMETYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
];

@Injectable()
export class UserUseCase {
  constructor(
    private readonly UserRepository: PrismaUserRepository,
    private readonly fileUploadService: FileUploadService,
  ) { }

  async userMe(accountId: string): Promise<any> {
    const userAccount = await this.UserRepository.findByAccountId(accountId);
    return userAccount;
  }
  async updateMe(
    accountId: string,
    data: UserUpdateDto,
    avatarFile?: Express.Multer.File,
  ): Promise<any> {
    if (avatarFile) {
      data.avatar = await this.fileUploadService.uploadGeneric(avatarFile, {
        mimetypesAllowed: USER_AVATAR_MIMETYPES,
        remotePath: `/Files/${accountId}/Avatar`,
        visibility: 'public',
        fileNameGenerator: (file) => {
          const originalName = file.originalname || file.filename || 'file.png';
          const extension = path.extname(originalName) || '.png';
          return `avatar-${Date.now()}${extension}`;
        },
      });
    }

    const userAccount = await this.UserRepository.findUpdateByAccountId(
      accountId,
      data,
    );
    return userAccount;
  }
  async findById(id: string) {
    return await this.UserRepository.findById(id);
  }
  async findAll(adminId: string) {
    return await this.UserRepository.findAll(adminId);
  }
  async locationMy(id: string, data: UserLocationInterface) {
    return await this.UserRepository.locationMy(id, data);
  }
}
