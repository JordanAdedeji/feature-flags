import { FlagService } from '../services/flag.service';
import { InMemoryFlagRepository } from '../repositories/flag.repository';

describe('FlagService', () => {
  let service: FlagService;
  let repository: InMemoryFlagRepository;

  beforeEach(() => {
    repository = new InMemoryFlagRepository();
    service = new FlagService(repository);
  });

  describe('createFlag', () => {
    it('should create a flag with default environments', async () => {
      const flag = await service.createFlag({
        key: 'new-feature',
        name: 'New Feature',
      });

      expect(flag.key).toBe('new-feature');
      expect(flag.name).toBe('New Feature');
      expect(flag.enabled).toBe(false);
      expect(flag.environments).toHaveLength(3);
      expect(flag.rules).toHaveLength(0);
    });

    it('should throw error for duplicate key', async () => {
      await service.createFlag({ key: 'existing', name: 'Test' });

      await expect(
        service.createFlag({ key: 'existing', name: 'Another' })
      ).rejects.toThrow('Flag key already exists');
    });

    it('should create flag with custom environments', async () => {
      const flag = await service.createFlag({
        key: 'custom-env',
        name: 'Custom',
        environments: [{ name: 'preview', enabled: true }],
      });

      expect(flag.environments).toHaveLength(1);
      expect(flag.environments[0].name).toBe('preview');
    });
  });

  describe('evaluate', () => {
    it('should return false for non-existent flag', async () => {
      const result = await service.evaluate('missing', {});
      
      expect(result.enabled).toBe(false);
      expect(result.reason).toBe('default');
    });

    it('should return false when flag is globally disabled', async () => {
      await service.createFlag({
        key: 'disabled-flag',
        name: 'Disabled',
        enabled: false,
      });

      const result = await service.evaluate('disabled-flag', {});
      
      expect(result.enabled).toBe(false);
      expect(result.reason).toBe('disabled');
    });

    it('should return false when environment is disabled', async () => {
      await service.createFlag({
        key: 'env-test',
        name: 'Env Test',
        enabled: true,
        environments: [{ name: 'production', enabled: false }],
      });

      const result = await service.evaluate('env-test', {}, 'production');
      
      expect(result.enabled).toBe(false);
      expect(result.reason).toBe('environment');
    });

    it('should return true when targeting rule matches', async () => {
      const flag = await service.createFlag({
        key: 'targeted',
        name: 'Targeted Feature',
        enabled: true,
        environments: [{ name: 'production', enabled: true }],
      });

      await service.addRule('targeted', {
        attribute: 'email',
        operator: 'endsWith',
        value: '@company.com',
      });

      const result = await service.evaluate(
        'targeted',
        { email: 'user@company.com' },
        'production'
      );
      
      expect(result.enabled).toBe(true);
      expect(result.reason).toBe('rule_match');
    });

    it('should support "in" operator for array values', async () => {
      await service.createFlag({
        key: 'beta-users',
        name: 'Beta Users',
        enabled: true,
        environments: [{ name: 'production', enabled: true }],
      });

      await service.addRule('beta-users', {
        attribute: 'userId',
        operator: 'in',
        value: ['user-1', 'user-2', 'user-3'],
      });

      const result1 = await service.evaluate(
        'beta-users',
        { userId: 'user-2' },
        'production'
      );
      expect(result1.enabled).toBe(true);

      const result2 = await service.evaluate(
        'beta-users',
        { userId: 'user-999' },
        'production'
      );
      expect(result2.enabled).toBe(true); // Falls through to default enabled
    });
  });

  describe('evaluateBulk', () => {
    it('should evaluate multiple flags at once', async () => {
      await service.createFlag({ key: 'flag-a', name: 'A', enabled: true });
      await service.createFlag({ key: 'flag-b', name: 'B', enabled: false });
      await service.createFlag({ key: 'flag-c', name: 'C', enabled: true });

      const results = await service.evaluateBulk(
        ['flag-a', 'flag-b', 'flag-c', 'flag-missing'],
        {},
        'development'
      );

      expect(results['flag-a']).toBe(true);
      expect(results['flag-b']).toBe(false);
      expect(results['flag-c']).toBe(true);
      expect(results['flag-missing']).toBe(false);
    });
  });

  describe('toggleFlag', () => {
    it('should toggle flag enabled state', async () => {
      await service.createFlag({ key: 'toggle-test', name: 'Toggle', enabled: false });

      const enabled = await service.toggleFlag('toggle-test', true);
      expect(enabled?.enabled).toBe(true);

      const disabled = await service.toggleFlag('toggle-test', false);
      expect(disabled?.enabled).toBe(false);
    });
  });

  describe('rules management', () => {
    it('should add and remove rules', async () => {
      await service.createFlag({ key: 'rules-test', name: 'Rules' });

      const withRule = await service.addRule('rules-test', {
        attribute: 'country',
        operator: 'equals',
        value: 'US',
      });
      expect(withRule?.rules).toHaveLength(1);

      const ruleId = withRule!.rules[0].id;
      const withoutRule = await service.removeRule('rules-test', ruleId);
      expect(withoutRule?.rules).toHaveLength(0);
    });
  });
});
