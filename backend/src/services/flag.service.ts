import { v4 as uuidv4 } from 'uuid';
import {
  FeatureFlag,
  TargetingRule,
  EvaluationContext,
  EvaluationResult,
} from '../types';
import { IFlagRepository } from '../repositories/flag.repository';
import { CreateFlagInput, UpdateFlagInput, AddRuleInput } from '../validators/flag.validator';

export class FlagService {
  constructor(private readonly flagRepository: IFlagRepository) {}

  async createFlag(input: CreateFlagInput): Promise<FeatureFlag> {
    const existing = await this.flagRepository.findByKey(input.key);
    if (existing) {
      throw new Error('Flag key already exists');
    }

    const now = new Date();
    const flag: FeatureFlag = {
      id: uuidv4(),
      key: input.key,
      name: input.name,
      description: input.description || '',
      enabled: input.enabled ?? false,
      environments: input.environments || [
        { name: 'development', enabled: true },
        { name: 'staging', enabled: false },
        { name: 'production', enabled: false },
      ],
      rules: [],
      createdAt: now,
      updatedAt: now,
    };

    return this.flagRepository.create(flag);
  }

  async getFlag(key: string): Promise<FeatureFlag | null> {
    return this.flagRepository.findByKey(key);
  }

  async getAllFlags(): Promise<FeatureFlag[]> {
    return this.flagRepository.findAll();
  }

  async updateFlag(key: string, input: UpdateFlagInput): Promise<FeatureFlag | null> {
    return this.flagRepository.update(key, input);
  }

  async deleteFlag(key: string): Promise<boolean> {
    return this.flagRepository.delete(key);
  }

  async toggleFlag(key: string, enabled: boolean): Promise<FeatureFlag | null> {
    return this.flagRepository.update(key, { enabled });
  }

  async addRule(key: string, input: AddRuleInput): Promise<FeatureFlag | null> {
    const rule: TargetingRule = {
      id: uuidv4(),
      ...input,
      enabled: input.enabled ?? true,
    };
    return this.flagRepository.addRule(key, rule);
  }

  async removeRule(key: string, ruleId: string): Promise<FeatureFlag | null> {
    return this.flagRepository.removeRule(key, ruleId);
  }

  async evaluate(
    key: string,
    context: EvaluationContext,
    environment = 'production'
  ): Promise<EvaluationResult> {
    const flag = await this.flagRepository.findByKey(key);

    if (!flag) {
      return { key, enabled: false, reason: 'default' };
    }

    // Check if globally disabled
    if (!flag.enabled) {
      return { key, enabled: false, reason: 'disabled' };
    }

    // Check environment-specific setting
    const envConfig = flag.environments.find((e) => e.name === environment);
    if (envConfig && !envConfig.enabled) {
      return { key, enabled: false, reason: 'environment' };
    }

    // Check targeting rules
    for (const rule of flag.rules) {
      if (!rule.enabled) continue;

      const contextValue = context[rule.attribute];
      if (contextValue && this.evaluateRule(rule, contextValue)) {
        return { key, enabled: true, reason: 'rule_match' };
      }
    }

    // If no rules or no match, return default enabled state
    return { key, enabled: flag.enabled, reason: 'default' };
  }

  async evaluateBulk(
    keys: string[],
    context: EvaluationContext,
    environment = 'production'
  ): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};
    
    for (const key of keys) {
      const result = await this.evaluate(key, context, environment);
      results[key] = result.enabled;
    }

    return results;
  }

  private evaluateRule(rule: TargetingRule, contextValue: string): boolean {
    const { operator, value } = rule;

    switch (operator) {
      case 'equals':
        return contextValue === value;
      case 'contains':
        return contextValue.includes(value as string);
      case 'startsWith':
        return contextValue.startsWith(value as string);
      case 'endsWith':
        return contextValue.endsWith(value as string);
      case 'in':
        return Array.isArray(value) && value.includes(contextValue);
      default:
        return false;
    }
  }
}
