import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';
import { env } from './config/env';
import routes from './routes';
import { generalRateLimit } from './middlewares/rateLimit.middleware';
import { errorMiddleware } from './middlewares/error.middleware';

const swaggerDocument = YAML.load(path.join(__dirname, '../swagger.yaml'));

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(','),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(generalRateLimit);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'detective-master-api' });
  });

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  app.use('/api/v1', routes);

  app.use(errorMiddleware);

  return app;
}
