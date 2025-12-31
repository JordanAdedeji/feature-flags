import { Router } from 'express';
import { FlagController } from '../controllers/flag.controller';

export function createFlagRoutes(controller: FlagController): Router {
  const router = Router();

  // CRUD routes
  router.post('/api/flags', controller.createFlag);
  router.get('/api/flags', controller.getAllFlags);
  router.get('/api/flags/:key', controller.getFlag);
  router.patch('/api/flags/:key', controller.updateFlag);
  router.delete('/api/flags/:key', controller.deleteFlag);

  // Toggle route
  router.post('/api/flags/:key/toggle', controller.toggleFlag);

  // Rules routes
  router.post('/api/flags/:key/rules', controller.addRule);
  router.delete('/api/flags/:key/rules/:ruleId', controller.removeRule);

  // Evaluation routes (SDK endpoints)
  router.post('/api/evaluate/:key', controller.evaluate);
  router.post('/api/evaluate', controller.evaluateBulk);

  return router;
}
