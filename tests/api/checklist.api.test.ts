import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../../backend/src/app';
import { disconnectTestDb } from '../test-setup/teardown';

describe('Checklist & Maintenance API Tests', () => {
  let operatorToken = '';
  let supervisorToken = '';

  beforeAll(async () => {
    const op = await request(app).post('/api/auth/login').send({
      email: 'operator1@telematics.com',
      password: 'Operator@123',
    });
    operatorToken = op.body.data.token;

    const sup = await request(app).post('/api/auth/login').send({
      email: 'supervisor@telematics.com',
      password: 'Supervisor@123',
    });
    supervisorToken = sup.body.data.token;
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('lists seeded checklists for authenticated users', async () => {
    const res = await request(app)
      .get('/api/checklists')
      .set('Authorization', `Bearer ${operatorToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(3);
  });

  it('TC-13: creates and resolves a maintenance report', async () => {
    const eqRes = await request(app)
      .get('/api/equipment/code/HP-002')
      .set('Authorization', `Bearer ${operatorToken}`);
    const eqId = eqRes.body.data.id;

    const createRes = await request(app)
      .post('/api/maintenance')
      .set('Authorization', `Bearer ${operatorToken}`)
      .send({
        equipmentId: eqId,
        title: 'Minor hydraulic seal weep',
        description: 'Observed slight oil seepage near upper manifold during check.',
        priority: 'LOW',
      });

    expect(createRes.status).toBe(201);
    const reportId = createRes.body.data.id;

    const resolveRes = await request(app)
      .put(`/api/maintenance/${reportId}`)
      .set('Authorization', `Bearer ${supervisorToken}`)
      .send({
        status: 'RESOLVED',
        resolution: 'Replaced seal and pressure-tested.',
      });

    expect(resolveRes.status).toBe(200);
    expect(resolveRes.body.data.status).toBe('RESOLVED');
  });
});
