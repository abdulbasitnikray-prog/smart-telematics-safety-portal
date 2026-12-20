import axios from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDemoAdapter } from '../../frontend/src/shared/services/demo-api';

const demoClient = axios.create({ adapter: createDemoAdapter });
const storedValues = new Map<string, string>();

beforeEach(() => {
  storedValues.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storedValues.get(key) ?? null,
    setItem: (key: string, value: string) => storedValues.set(key, value),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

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

  it('persists newly created demo accounts and authenticates them after a reload', async () => {
    await demoClient.post('/auth/register', {
      name: 'Presentation Operator',
      email: 'new.operator@example.com',
      employeeId: 'DEMO-NEW-01',
      password: 'PresentationPass123',
      role: 'OPERATOR',
    });

    const savedAccounts = JSON.parse(storedValues.get('telematics_demo_accounts') || '[]');
    expect(savedAccounts).toHaveLength(1);
    expect(savedAccounts[0].password).toBeUndefined();
    expect(savedAccounts[0].passwordHash).toBeTruthy();

    const login = await demoClient.post('/auth/login', {
      email: 'new.operator@example.com',
      password: 'PresentationPass123',
    });
    const currentUser = await demoClient.get('/auth/me', {
      headers: { Authorization: `Bearer ${login.data.data.token}` },
    });

    expect(currentUser.data.data.email).toBe('new.operator@example.com');
    await expect(
      demoClient.post('/auth/register', {
        name: 'Duplicate Operator',
        email: 'NEW.OPERATOR@example.com',
        employeeId: 'DEMO-NEW-02',
        password: 'PresentationPass123',
        role: 'OPERATOR',
      }),
    ).rejects.toMatchObject({ response: { status: 409 } });
    await expect(
      demoClient.post('/auth/register', {
        name: 'Duplicate Employee',
        email: 'another.operator@example.com',
        employeeId: 'DEMO-NEW-01',
        password: 'PresentationPass123',
        role: 'OPERATOR',
      }),
    ).rejects.toMatchObject({ response: { status: 409 } });

    await demoClient.put(
      `/auth/users/${currentUser.data.data.id}/status`,
      { isActive: false },
      { headers: { Authorization: 'Bearer demo:admin%40telematics.com' } },
    );
    await expect(
      demoClient.post('/auth/login', {
        email: 'new.operator@example.com',
        password: 'PresentationPass123',
      }),
    ).rejects.toMatchObject({ response: { status: 401 } });
  });
});
