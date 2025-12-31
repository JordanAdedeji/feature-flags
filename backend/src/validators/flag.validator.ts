import { z } from 'zod';

export const environmentSchema = z.object({
  name: z.string().min(1).max(50),
  enabled: z.boolean(),
});

export const targetingRuleSchema = z.object({
  attribute: z.string().min(1),
  operator: z.enum(['equals', 'contains', 'startsWith', 'endsWith', 'in']),
  value: z.union([z.string(), z.array(z.string())]),
  enabled: z.boolean().default(true),
});

export const createFlagSchema = z.object({
  key: z
    .string()
    .min(2, 'Key must be at least 2 characters')
    .max(100, 'Key must be at most 100 characters')
    .regex(/^[a-z][a-z0-9_-]*$/, 'Key must start with a letter and contain only lowercase letters, numbers, hyphens, and underscores'),
  name: z.string().min(1, 'Name is required').max(200),
  description: z.string().max(500).optional(),
  enabled: z.boolean().default(false),
  environments: z.array(environmentSchema).optional(),
});

export const updateFlagSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(500).optional(),
  enabled: z.boolean().optional(),
  environments: z.array(environmentSchema).optional(),
});

export const addRuleSchema = targetingRuleSchema;

export const evaluateContextSchema = z.record(z.string());

export type CreateFlagInput = z.infer<typeof createFlagSchema>;
export type UpdateFlagInput = z.infer<typeof updateFlagSchema>;
export type AddRuleInput = z.infer<typeof addRuleSchema>;
