import axios from 'axios';
import { describe, expect, it } from 'vitest';
import { createDemoAdapter } from '../../frontend/src/shared/services/demo-api';

const demoClient = axios.create({ adapter: createDemoAdapter });

describe('Presentation demo API', () => {
  it('authenticates the published demo roles without a server', async () => {
    const response = await demoClient.post('/auth/login', {
      email: 'supervisor@telematics.com',
      password: 'Supervisor@123',
    });

    expect(response.data.data.user.role).toBe('SUPERVISOR');
    expect(response.data.data.token).toContain('supervisor%40telematics.com');
  });

  it('rejects credentials that are not in the demo account list', async () => {
    await expect(
      demoClient.post('/auth/login', {
        email: 'unknown@telematics.com',
        password: 'NoSuchPassword',
      }),
    ).rejects.toMatchObject({
      response: {
        status: 401,
        data: { message: 'Invalid demo email or password.' },
      },
    });
  });

  it('serves sample dashboard data through the local adapter', async () => {
    const response = await demoClient.get('/dashboard/stats', {
      headers: { Authorization: 'Bearer demo:admin%40telematics.com' },
    });

    expect(response.data.data.totalEquipment).toBeGreaterThan(0);
    expect(response.data.data.totalOperators).toBe(3);
  });
});
