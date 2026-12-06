import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../../backend/src/app';
import { prisma } from '../../backend/src/config/database';
import { disconnectTestDb } from '../test-setup/teardown';

describe('Inspection & Access Pass Integration Tests', () => {
  let operatorToken = '';
  let supervisorToken = '';
  let equipmentId = '';
  let checklistId = '';
  let criticalItemId = '';
  let allItemIds: string[] = [];
  let issuedPassId = '';
  let issuedPassCode = '';

  beforeAll(async () => {
    const opLogin = await request(app).post('/api/auth/login').send({
      email: 'operator1@telematics.com',
      password: 'Operator@123',
    });
    operatorToken = opLogin.body.data.token;

    const supLogin = await request(app).post('/api/auth/login').send({
      email: 'supervisor@telematics.com',
      password: 'Supervisor@123',
    });
    supervisorToken = supLogin.body.data.token;

    const eqRes = await request(app)
      .get('/api/equipment/code/CNC-001')
      .set('Authorization', `Bearer ${operatorToken}`);

    equipmentId = eqRes.body.data.id;
    checklistId = eqRes.body.data.checklist.id;
    const items = eqRes.body.data.checklist.items as Array<{ id: string; isCritical: boolean }>;
    allItemIds = items.map((i) => i.id);
    criticalItemId = items.find((i) => i.isCritical)?.id || items[0].id;
  });

  afterAll(async () => {
    if (equipmentId) {
      await prisma.equipment.update({
        where: { id: equipmentId },
        data: { status: 'OPERATIONAL' },
      });
    }
    await disconnectTestDb();
  });

  it('TC-08 & TC-09: passes inspection and generates an active access pass', async () => {
    const res = await request(app)
      .post('/api/inspections')
      .set('Authorization', `Bearer ${operatorToken}`)
      .send({
        equipmentId,
        checklistId,
        responses: allItemIds.map((id) => ({ checklistItemId: id, answer: 'YES' })),
        notes: 'Integration test passed',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.inspection.status).toBe('PASSED');
    expect(res.body.data.accessPass).toBeTruthy();
    expect(res.body.data.accessPass.status).toBe('ACTIVE');
    issuedPassId = res.body.data.accessPass.id;
    issuedPassCode = res.body.data.accessPass.passCode;
  });

  it('TC-11 & TC-12: verifies and revokes access pass', async () => {
    const verifyRes = await request(app)
      .get(`/api/access-passes/verify/${issuedPassCode}`)
      .set('Authorization', `Bearer ${operatorToken}`);
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.valid).toBe(true);

    const revokeRes = await request(app)
      .put(`/api/access-passes/${issuedPassId}/revoke`)
      .set('Authorization', `Bearer ${supervisorToken}`);
    expect(revokeRes.status).toBe(200);
    expect(revokeRes.body.data.status).toBe('REVOKED');
  });

  it('TC-09b: fails critical inspection, blocks pass, and sets equipment OUT_OF_SERVICE', async () => {
    const res = await request(app)
      .post('/api/inspections')
      .set('Authorization', `Bearer ${operatorToken}`)
      .send({
        equipmentId,
        checklistId,
        responses: allItemIds.map((id) => ({
          checklistItemId: id,
          answer: id === criticalItemId ? 'NO' : 'YES',
          remarks: id === criticalItemId ? 'Emergency stop faulty' : undefined,
        })),
      });

    expect(res.status).toBe(201);
    expect(res.body.data.inspection.status).toBe('FAILED');
    expect(res.body.data.accessPass).toBeNull();
    expect(res.body.data.equipmentDisabled).toBe(true);

    const blockedRes = await request(app)
      .post('/api/inspections')
      .set('Authorization', `Bearer ${operatorToken}`)
      .send({
        equipmentId,
        checklistId,
        responses: allItemIds.map((id) => ({ checklistItemId: id, answer: 'YES' })),
      });
    expect(blockedRes.status).toBe(400);
  });
});
