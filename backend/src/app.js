import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

export const createApp = () => {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(
    cors({
      origin(origin, cb) {
        if (!origin) return cb(null, true); // curl, healthchecks
        if (env.corsOrigins.includes(origin)) return cb(null, true);
        return cb(new Error(`CORS: ${origin} not allowed`));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '256kb' }));
  app.use(morgan(env.isProd ? 'combined' : 'dev'));

  app.get('/health', (_req, res) =>
    res.json({ status: 'ok', service: 'careplus-api', time: new Date().toISOString() })
  );

  app.use('/api', apiLimiter, routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
