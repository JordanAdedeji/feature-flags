import { FeatureFlag, TargetingRule } from '../types';

export interface IFlagRepository {
  create(flag: FeatureFlag): Promise<FeatureFlag>;
  findByKey(key: string): Promise<FeatureFlag | null>;
  findById(id: string): Promise<FeatureFlag | null>;
  findAll(): Promise<FeatureFlag[]>;
  update(key: string, updates: Partial<FeatureFlag>): Promise<FeatureFlag | null>;
  delete(key: string): Promise<boolean>;
  addRule(key: string, rule: TargetingRule): Promise<FeatureFlag | null>;
  removeRule(key: string, ruleId: string): Promise<FeatureFlag | null>;
}

export class InMemoryFlagRepository implements IFlagRepository {
  private flags: Map<string, FeatureFlag> = new Map();

  async create(flag: FeatureFlag): Promise<FeatureFlag> {
    this.flags.set(flag.key, { ...flag });
    return flag;
  }

  async findByKey(key: string): Promise<FeatureFlag | null> {
    const flag = this.flags.get(key);
    return flag ? { ...flag } : null;
  }

  async findById(id: string): Promise<FeatureFlag | null> {
    for (const flag of this.flags.values()) {
      if (flag.id === id) return { ...flag };
    }
    return null;
  }

  async findAll(): Promise<FeatureFlag[]> {
    return Array.from(this.flags.values()).map((f) => ({ ...f }));
  }

  async update(key: string, updates: Partial<FeatureFlag>): Promise<FeatureFlag | null> {
    const existing = this.flags.get(key);
    if (!existing) return null;

    const updated: FeatureFlag = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.flags.set(key, updated);
    return { ...updated };
  }

  async delete(key: string): Promise<boolean> {
    return this.flags.delete(key);
  }

  async addRule(key: string, rule: TargetingRule): Promise<FeatureFlag | null> {
    const flag = this.flags.get(key);
    if (!flag) return null;

    flag.rules.push(rule);
    flag.updatedAt = new Date();
    return { ...flag };
  }

  async removeRule(key: string, ruleId: string): Promise<FeatureFlag | null> {
    const flag = this.flags.get(key);
    if (!flag) return null;

    flag.rules = flag.rules.filter((r) => r.id !== ruleId);
    flag.updatedAt = new Date();
    return { ...flag };
  }

  clear(): void {
    this.flags.clear();
  }
}
