export interface FeatureFlag {
  id: string;
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  environments: Environment[];
  rules: TargetingRule[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Environment {
  name: string;
  enabled: boolean;
}

export interface TargetingRule {
  id: string;
  attribute: string;
  operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'in';
  value: string | string[];
  enabled: boolean;
}

export interface EvaluationContext {
  userId?: string;
  email?: string;
  country?: string;
  [key: string]: string | undefined;
}

export interface EvaluationResult {
  key: string;
  enabled: boolean;
  reason: 'default' | 'rule_match' | 'environment' | 'disabled';
}

export interface CreateFlagDto {
  key: string;
  name: string;
  description?: string;
  enabled?: boolean;
  environments?: Environment[];
}

export interface UpdateFlagDto {
  name?: string;
  description?: string;
  enabled?: boolean;
  environments?: Environment[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
