import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('production JWT configuration', () => {
  it('rejects missing secrets', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('JWT_SECRET', '');
    vi.stubEnv('JWT_REFRESH_SECRET', '');

    await expect(import('../../backend/src/config/env')).rejects.toThrow('JWT_SECRET must be a unique value');
  });

  it('rejects secrets shorter than 32 characters', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('JWT_SECRET', 'short');
    vi.stubEnv('JWT_REFRESH_SECRET', 'another-short');

    await expect(import('../../backend/src/config/env')).rejects.toThrow('JWT_SECRET must be a unique value');
  });

  it('rejects local development fallback values in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('JWT_SECRET', 'local-development-only-access-secret');
    vi.stubEnv('JWT_REFRESH_SECRET', 'b'.repeat(32));

    await expect(import('../../backend/src/config/env')).rejects.toThrow('JWT_SECRET must be a unique value');
  });

  it('rejects using the same secret for access and refresh tokens', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('JWT_SECRET', 'a'.repeat(32));
    vi.stubEnv('JWT_REFRESH_SECRET', 'a'.repeat(32));

    await expect(import('../../backend/src/config/env')).rejects.toThrow('must be different in production');
  });

  it('accepts distinct production secrets with at least 32 characters', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('JWT_SECRET', 'a'.repeat(32));
    vi.stubEnv('JWT_REFRESH_SECRET', 'b'.repeat(32));

    const { env } = await import('../../backend/src/config/env');
    expect(env.JWT_SECRET).toBe('a'.repeat(32));
    expect(env.JWT_REFRESH_SECRET).toBe('b'.repeat(32));
  });
});
