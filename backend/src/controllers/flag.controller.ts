import { Request, Response } from 'express';
import { FlagService } from '../services/flag.service';
import {
  createFlagSchema,
  updateFlagSchema,
  addRuleSchema,
  evaluateContextSchema,
} from '../validators/flag.validator';

export class FlagController {
  constructor(private readonly flagService: FlagService) {}

  createFlag = async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = createFlagSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({
          success: false,
          error: validation.error.errors[0].message,
        });
        return;
      }

      const flag = await this.flagService.createFlag(validation.data);
      res.status(201).json({ success: true, data: flag });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Internal error';
      const status = message === 'Flag key already exists' ? 409 : 500;
      res.status(status).json({ success: false, error: message });
    }
  };

  getFlag = async (req: Request, res: Response): Promise<void> => {
    try {
      const flag = await this.flagService.getFlag(req.params.key);
      if (!flag) {
        res.status(404).json({ success: false, error: 'Flag not found' });
        return;
      }
      res.json({ success: true, data: flag });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal error' });
    }
  };

  getAllFlags = async (_req: Request, res: Response): Promise<void> => {
    try {
      const flags = await this.flagService.getAllFlags();
      res.json({ success: true, data: flags });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal error' });
    }
  };

  updateFlag = async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = updateFlagSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({
          success: false,
          error: validation.error.errors[0].message,
        });
        return;
      }

      const flag = await this.flagService.updateFlag(req.params.key, validation.data);
      if (!flag) {
        res.status(404).json({ success: false, error: 'Flag not found' });
        return;
      }
      res.json({ success: true, data: flag });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal error' });
    }
  };

  deleteFlag = async (req: Request, res: Response): Promise<void> => {
    try {
      const deleted = await this.flagService.deleteFlag(req.params.key);
      if (!deleted) {
        res.status(404).json({ success: false, error: 'Flag not found' });
        return;
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal error' });
    }
  };

  toggleFlag = async (req: Request, res: Response): Promise<void> => {
    try {
      const { enabled } = req.body;
      if (typeof enabled !== 'boolean') {
        res.status(400).json({ success: false, error: 'enabled must be a boolean' });
        return;
      }

      const flag = await this.flagService.toggleFlag(req.params.key, enabled);
      if (!flag) {
        res.status(404).json({ success: false, error: 'Flag not found' });
        return;
      }
      res.json({ success: true, data: flag });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal error' });
    }
  };

  addRule = async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = addRuleSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({
          success: false,
          error: validation.error.errors[0].message,
        });
        return;
      }

      const flag = await this.flagService.addRule(req.params.key, validation.data);
      if (!flag) {
        res.status(404).json({ success: false, error: 'Flag not found' });
        return;
      }
      res.status(201).json({ success: true, data: flag });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal error' });
    }
  };

  removeRule = async (req: Request, res: Response): Promise<void> => {
    try {
      const flag = await this.flagService.removeRule(req.params.key, req.params.ruleId);
      if (!flag) {
        res.status(404).json({ success: false, error: 'Flag or rule not found' });
        return;
      }
      res.json({ success: true, data: flag });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal error' });
    }
  };

  evaluate = async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = evaluateContextSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({ success: false, error: 'Invalid context' });
        return;
      }

      const environment = (req.query.env as string) || 'production';
      const result = await this.flagService.evaluate(
        req.params.key,
        validation.data,
        environment
      );
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal error' });
    }
  };

  evaluateBulk = async (req: Request, res: Response): Promise<void> => {
    try {
      const { keys, context } = req.body;
      
      if (!Array.isArray(keys) || keys.length === 0) {
        res.status(400).json({ success: false, error: 'keys must be a non-empty array' });
        return;
      }

      const environment = (req.query.env as string) || 'production';
      const results = await this.flagService.evaluateBulk(keys, context || {}, environment);
      res.json({ success: true, data: results });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Internal error' });
    }
  };
}
