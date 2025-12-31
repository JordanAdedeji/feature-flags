import request from 'supertest';
import { createApp } from '../app';
import { InMemoryFlagRepository } from '../repositories/flag.repository';

describe('Feature Flags API', () => {
  let app: ReturnType<typeof createApp>;
  let repository: InMemoryFlagRepository;

  beforeEach(() => {
    repository = new InMemoryFlagRepository();
    app = createApp(repository);
  });

  describe('POST /api/flags', () => {
    it('should create a new flag', async () => {
      const response = await request(app)
        .post('/api/flags')
        .send({ key: 'new-feature', name: 'New Feature' });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.key).toBe('new-feature');
    });

    it('should reject invalid key format', async () => {
      const response = await request(app)
        .post('/api/flags')
        .send({ key: 'Invalid Key!', name: 'Test' });

      expect(response.status).toBe(400);
    });

    it('should reject duplicate keys', async () => {
      await request(app)
        .post('/api/flags')
        .send({ key: 'duplicate', name: 'First' });

      const response = await request(app)
        .post('/api/flags')
        .send({ key: 'duplicate', name: 'Second' });

      expect(response.status).toBe(409);
    });
  });

  describe('GET /api/flags', () => {
    it('should return all flags', async () => {
      await request(app).post('/api/flags').send({ key: 'flag-1', name: 'One' });
      await request(app).post('/api/flags').send({ key: 'flag-2', name: 'Two' });

      const response = await request(app).get('/api/flags');

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);
    });
  });

  describe('GET /api/flags/:key', () => {
    it('should return a specific flag', async () => {
      await request(app)
        .post('/api/flags')
        .send({ key: 'specific', name: 'Specific Flag' });

      const response = await request(app).get('/api/flags/specific');

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('Specific Flag');
    });

    it('should return 404 for non-existent flag', async () => {
      const response = await request(app).get('/api/flags/missing');

      expect(response.status).toBe(404);
    });
  });

  describe('POST /api/flags/:key/toggle', () => {
    it('should toggle flag state', async () => {
      await request(app)
        .post('/api/flags')
        .send({ key: 'toggle-test', name: 'Toggle' });

      const response = await request(app)
        .post('/api/flags/toggle-test/toggle')
        .send({ enabled: true });

      expect(response.status).toBe(200);
      expect(response.body.data.enabled).toBe(true);
    });
  });

  describe('POST /api/flags/:key/rules', () => {
    it('should add a targeting rule', async () => {
      await request(app)
        .post('/api/flags')
        .send({ key: 'targeted', name: 'Targeted' });

      const response = await request(app)
        .post('/api/flags/targeted/rules')
        .send({
          attribute: 'email',
          operator: 'endsWith',
          value: '@beta.com',
        });

      expect(response.status).toBe(201);
      expect(response.body.data.rules).toHaveLength(1);
    });
  });

  describe('POST /api/evaluate/:key', () => {
    it('should evaluate a flag with context', async () => {
      await request(app)
        .post('/api/flags')
        .send({ key: 'eval-test', name: 'Eval', enabled: true });

      await request(app)
        .post('/api/flags/eval-test/rules')
        .send({
          attribute: 'userId',
          operator: 'equals',
          value: 'test-user',
        });

      const response = await request(app)
        .post('/api/evaluate/eval-test?env=development')
        .send({ userId: 'test-user' });

      expect(response.status).toBe(200);
      expect(response.body.data.enabled).toBe(true);
      expect(response.body.data.reason).toBe('rule_match');
    });
  });

  describe('POST /api/evaluate (bulk)', () => {
    it('should evaluate multiple flags', async () => {
      await request(app).post('/api/flags').send({ key: 'bulk-a', name: 'A', enabled: true });
      await request(app).post('/api/flags').send({ key: 'bulk-b', name: 'B', enabled: false });

      const response = await request(app)
        .post('/api/evaluate')
        .send({
          keys: ['bulk-a', 'bulk-b', 'missing'],
          context: {},
        });

      expect(response.status).toBe(200);
      expect(response.body.data['bulk-a']).toBe(true);
      expect(response.body.data['bulk-b']).toBe(false);
      expect(response.body.data['missing']).toBe(false);
    });
  });
});
