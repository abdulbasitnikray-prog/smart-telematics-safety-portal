import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../../backend/src/app';
import { disconnectTestDb } from '../test-setup/teardown';

describe('Equipment API Tests', () => {
  let operatorToken = '';
  let adminToken = '';

  beforeAll(async () => {
    const op = await request(app).post('/api/auth/login').send({
      email: 'operator1@telematics.com',
      password: 'Operator@123',
    });
    operatorToken = op.body.data.token;

    const adm = await request(app).post('/api/auth/login').send({
      email: 'admin@telematics.com',
      password: 'Admin@123',
    });
    adminToken = adm.body.data.token;
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('TC-05: retrieves equipment by QR code CNC-001', async () => {
    const res = await request(app)
      .get('/api/equipment/code/CNC-001')
      .set('Authorization', `Bearer ${operatorToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.code).toBe('CNC-001');
    expect(res.body.data.checklist).toBeTruthy();
  });

  it('TC-06: returns 404 for unknown equipment code', async () => {
    const res = await request(app)
      .get('/api/equipment/code/UNKNOWN-999')
      .set('Authorization', `Bearer ${operatorToken}`);

    expect(res.status).toBe(404);
  });

  it('TC-03: blocks operator from creating equipment (RBAC 403)', async () => {
    const res = await request(app)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${operatorToken}`)
      .send({
        name: 'Unauthorized Machine',
        code: 'UNAUTH-1',
        category: 'Test',
        location: 'Lab',
        manufacturer: 'Test',
        model: 'X1',
        serialNumber: 'SN-UNAUTH-1',
      });

    expect(res.status).toBe(403);
  });

  it('allows admin to fetch dashboard stats', async () => {
    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.totalEquipment).toBeGreaterThanOrEqual(6);
  });
});
