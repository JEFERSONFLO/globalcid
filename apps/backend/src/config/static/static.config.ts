
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

export function setupStaticAssets(app: NestExpressApplication): void {
  // Sirve archivos estáticos del frontend/public (build)
  app.useStaticAssets(join(__dirname, '..', '..', '..', 'public'));

  // Sirve los archivos subidos por los usuarios
  // Disco: <cwd>/uploads/local/Files/default/default.png
  // URL:   /uploads/local/Files/default/default.png
  app.useStaticAssets(join(process.cwd(), 'uploads', 'local'), {
    prefix: '/uploads/local',
  });
  app.useStaticAssets(join(process.cwd(), 'uploads', 'Files'), {
    prefix: '/uploads/Files',
    setHeaders: (res) => {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  });
}


/* import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import * as express from 'express';

export function setupStaticAssets(app: NestExpressApplication): void {
  app.useStaticAssets(join(__dirname, '..', '..', '..', 'public'));



  app.useStaticAssets(join(process.cwd(), 'uploads'), {
    prefix: '/uploads/local',
  });


  
  app.use(
    '/uploads',
    express.static('/var/www/globalcid_ne_usr22/data/www/uploads'),
  );
}
 */