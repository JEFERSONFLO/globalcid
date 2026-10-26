// src/infrastructure/Sftp/sftp.service.ts
import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Readable } from 'stream';
import SftpClient from 'ssh2-sftp-client';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class SftpService {
  constructor(private readonly config: ConfigService) {}

  private getConnectionConfig() {
    const host = this.config.get<string>('SFTP_HOST');
    const port = this.config.get<number>('SFTP_PORT') ?? 22;
    const username = this.config.get<string>('SFTP_USER');
    const password = this.config.get<string>('SFTP_PASSWORD');

    if (!host || !username || !password) {
      throw new InternalServerErrorException('Credenciales SFTP incompletas en ENV');
    }

    return { host, port, username, password };
  }

  private isSftpEnabled(): boolean {
    return this.config.get<string>('SFTP_ENABLED') === 'true';
  }

  /**
   * Sube un archivo de manera concurrente, usando una nueva instancia de SFTP por subida.
   * Si SFTP no está disponible, se guarda localmente en /files.
   * @param stream - Stream del archivo
   * @param remoteDir - Directorio remoto
   * @param filename - Nombre del archivo
   */
  async uploadFile(stream: Readable, remoteDir: string, filename: string) {
    if (filename !== path.basename(filename)) {
      throw new BadRequestException('Nombre de archivo inválido');
    }

    if (this.isSftpEnabled()) {
      return this.uploadViaSftp(stream, remoteDir, filename);
    }

    return this.uploadLocal(stream, remoteDir, filename);
  }

  async deleteFile(remoteDir: string, filename: string): Promise<void> {
    if (filename !== path.basename(filename)) {
      throw new BadRequestException('Nombre de archivo inválido');
    }

    if (this.isSftpEnabled()) {
      await this.deleteViaSftp(remoteDir, filename);
      return;
    }

    const baseDir = path.resolve(process.cwd(), 'uploads');
    const relativeDir = remoteDir.replace(/^[/\\]+/, '');
    const targetPath = path.resolve(baseDir, relativeDir, filename);
    const relativeTarget = path.relative(baseDir, targetPath);
    if (relativeTarget.startsWith('..') || path.isAbsolute(relativeTarget)) {
      throw new BadRequestException('Ruta de almacenamiento inválida');
    }

    try {
      await fs.promises.unlink(targetPath);
    } catch (error: unknown) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }

  private async deleteViaSftp(remoteDir: string, filename: string) {
    const client = new SftpClient();
    const config = this.getConnectionConfig();
    try {
      await client.connect(config);
      await client.delete(`${remoteDir.replace(/\/$/, '')}/${filename}`);
    } finally {
      await client.end().catch(() => {});
    }
  }

  private async uploadViaSftp(stream: Readable, remoteDir: string, filename: string) {
    const client = new SftpClient(); // nueva instancia por subida
    const config = this.getConnectionConfig();

    try {
      await client.connect(config);

      // Crear directorio remoto si no existe (recursivo)
      await client.mkdir(remoteDir, true);

      const remotePath = `${remoteDir}/${filename}`;
      await client.put(stream, remotePath);

      return { success: true, path: remotePath, storage: 'sftp' };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'desconocido';
      throw new InternalServerErrorException(`Error subiendo archivo por SFTP: ${message}`);
    } finally {
      // Cerrar la conexión de esta instancia
      await client.end().catch(() => {});
    }
  }

  private async uploadLocal(stream: Readable, remoteDir: string, filename: string) {
    const baseDir = path.resolve(process.cwd(), 'uploads');
    const relativeDir = remoteDir.replace(/^[/\\]+/, '');
    const targetDir = path.resolve(baseDir, relativeDir);
    const relativeTarget = path.relative(baseDir, targetDir);

    if (relativeTarget.startsWith('..') || path.isAbsolute(relativeTarget)) {
      throw new BadRequestException('Ruta de almacenamiento inválida');
    }

    await fs.promises.mkdir(targetDir, { recursive: true });

    const filePath = path.join(targetDir, filename);
    const writeStream = fs.createWriteStream(filePath);

    stream.pipe(writeStream);

    await new Promise<void>((resolve, reject) => {
      writeStream.on('finish', resolve);
      writeStream.on('error', reject);
    });

    return { success: true, path: filePath, storage: 'local' };
  }
}
