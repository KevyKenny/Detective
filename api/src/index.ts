import { createApp } from './app';
import { connectDatabase } from './config/database';
import { env } from './config/env';
import { logger } from './utils/logger';

async function bootstrap() {
  await connectDatabase();

  const app = createApp();
  app.listen(env.PORT, '0.0.0.0', () => {
    logger.info(`Detective Master API running on port ${env.PORT}`);
    logger.info(`Swagger docs: http://localhost:${env.PORT}/api/docs`);
    logger.info(`LAN access: http://0.0.0.0:${env.PORT}/api/v1`);
  });
}

bootstrap().catch((error) => {
  logger.error('Failed to start server', error);
  process.exit(1);
});
