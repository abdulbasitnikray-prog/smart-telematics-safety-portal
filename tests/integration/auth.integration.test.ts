import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import app from '../../backend/src/app';
import { disconnectTestDb } from '../test-setup/teardown';

describe('Authentication Integration Tests', () => {
  afterAll(async () => {
    await disconnectTestDb();
  });

  it('TC-01: logs in with valid operator credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'operator1@telematics.com',
      password: 'Operator@123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.role).toBe('OPERATOR');
  });

  it('TC-02: rejects invalid password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'operator1@telematics.com',
      password: 'WrongPassword@1',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('TC-04: rejects unauthenticated /api/auth/me', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
