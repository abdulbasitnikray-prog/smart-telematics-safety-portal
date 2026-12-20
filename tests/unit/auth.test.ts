import { describe, it, expect } from 'vitest';
import { hashPassword, comparePassword } from '../../backend/src/utils/hash';
import { signToken, verifyToken } from '../../backend/src/utils/jwt';
import { adminCreateUserSchema, loginSchema, registerSchema } from '../../backend/src/validators/auth';

describe('Auth Utilities & Validators (Unit)', () => {
  it('hashes and verifies passwords with bcrypt', async () => {
    const hash = await hashPassword('Operator@123');
    expect(hash).not.toBe('Operator@123');
    expect(await comparePassword('Operator@123', hash)).toBe(true);
    expect(await comparePassword('WrongPassword', hash)).toBe(false);
  });

  it('signs and verifies JWT access tokens', () => {
    const token = signToken({
      userId: 'user-123',
      email: 'operator1@telematics.com',
      role: 'OPERATOR',
    });
    const decoded = verifyToken(token);
    expect(decoded.userId).toBe('user-123');
    expect(decoded.email).toBe('operator1@telematics.com');
    expect(decoded.role).toBe('OPERATOR');
  });

  it('validates login and registration schemas', () => {
    expect(loginSchema.safeParse({ email: 'bad-email', password: '123' }).success).toBe(false);
    expect(
      loginSchema.safeParse({ email: 'admin@telematics.com', password: 'Admin@123' }).success,
    ).toBe(true);

    expect(
      registerSchema.safeParse({
        name: 'Test User',
        email: 'test@telematics.com',
        password: 'weak',
        employeeId: 'EMP-99',
      }).success,
    ).toBe(false);

    const registration = registerSchema.parse({
      name: 'Test User',
      email: 'test@telematics.com',
      password: 'StrongPassword1',
      employeeId: 'EMP-99',
      role: 'ADMIN',
    });
    expect(registration).not.toHaveProperty('role');
  });

  it('validates admin-created user roles and requires a strong password', () => {
    const user = {
      name: 'Test User',
      email: 'test@telematics.com',
      password: 'StrongPassword1',
      employeeId: 'EMP-99',
      role: 'SUPERVISOR',
    };

    expect(adminCreateUserSchema.safeParse(user).success).toBe(true);
    expect(adminCreateUserSchema.safeParse({ ...user, password: 'Operator@12' }).success).toBe(false);
    expect(adminCreateUserSchema.safeParse({ ...user, role: 'UNKNOWN' }).success).toBe(false);
  });
});
