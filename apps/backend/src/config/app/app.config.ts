import { NestExpressApplication } from '@nestjs/platform-express';
import { corsConfig } from '../cors/cors.config';
import { setupMiddlewares } from '../middlewares/middleware.config';
import { setupValidation } from '../validation/validation.config';
import { setupStaticAssets } from '../static/static.config';
import { setupSwagger } from '../swagger/swagger.config';

export function setupApp(app: NestExpressApplication): void {
    // CORS must run before middleware that may return 401/403.
    app.enableCors(corsConfig);
    setupMiddlewares(app);
    setupValidation(app);
    setupStaticAssets(app);
    setupSwagger(app);
}