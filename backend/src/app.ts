import express, { Application } from 'express';
import cors from 'cors';
import { createFlagRoutes } from './routes/flag.routes';
import { FlagController } from './controllers/flag.controller';
import { FlagService } from './services/flag.service';
import { IFlagRepository } from './repositories/flag.repository';

export function createApp(flagRepository: IFlagRepository): Application {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const flagService = new FlagService(flagRepository);
  const flagController = new FlagController(flagService);

  app.use(createFlagRoutes(flagController));

  app.use((_req, res) => {
    res.status(404).json({ success: false, error: 'Not found' });
  });

  return app;
}
