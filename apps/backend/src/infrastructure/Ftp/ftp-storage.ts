// infra/sftp-storage.ts
import SftpClient from 'ssh2-sftp-client';
import { randomUUID } from 'crypto';
import { StorageEngine } from 'multer';

export class SftpStorage implements StorageEngine {
  private sftp = new SftpClient();

  constructor(
    private host: string,
    private user: string,
    private password: string,
    private remotePath: string,
    private port: number = 22,
  ) {}

  async _handleFile(
    req: any,
    file: Express.Multer.File,
    cb: (error?: any, info?: Partial<Express.Multer.File>) => void,
  ) {
    try {
      await this.sftp.connect({
        host: this.host,
        port: this.port,
        username: this.user,
        password: this.password,
      });

      const ext = file.originalname.split('.').pop();
      const filename = `${Date.now()}-${randomUUID()}.${ext}`;
      const fullPath = `${this.remotePath}/${filename}`;

      // Crear directorio si no existe
      try {
        await this.sftp.mkdir(this.remotePath, true);
      } catch {}

      // Subir archivo desde el stream
      await this.sftp.put(file.stream, fullPath);

      cb(null, {
        filename,
        path: fullPath,
        size: file.size,
      });

      await this.sftp.end();
    } catch (error) {
      cb(error);
    }
  }

  async _removeFile(
    req: any,
    file: Express.Multer.File,
    cb: (error: Error) => void,
  ) {
    try {
      await this.sftp.connect({
        host: this.host,
        port: this.port,
        username: this.user,
        password: this.password,
      });

      await this.sftp.delete(file.path);

      await this.sftp.end();

      cb(undefined!);
    } catch (error) {
      cb(error as Error);
    }
  }
}
