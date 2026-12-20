import { Role } from '@prisma/client';
import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { comparePassword, hashPassword } from '../utils/hash';
import { signToken } from '../utils/jwt';
import { AdminCreateUserInput, LoginInput, RegisterInput } from '../validators/auth';

const createUserAccount = async (
  input: Pick<RegisterInput, 'name' | 'email' | 'password' | 'employeeId'>,
  role: Role,
  auditAction: string,
  actorId?: string,
) => {
  const email = input.email.toLowerCase().trim();
  const employeeId = input.employeeId.trim();

  const existingEmail = await prisma.user.findUnique({ where: { email } });
  if (existingEmail) {
    throw new AppError('Email already registered', 409);
  }

  const existingEmp = await prisma.user.findUnique({ where: { employeeId } });
  if (existingEmp) {
    throw new AppError('Employee ID already registered', 409);
  }

  const user = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email,
      password: await hashPassword(input.password),
      role,
      employeeId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      employeeId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: actorId ?? user.id,
      action: auditAction,
      entityType: 'User',
      entityId: user.id,
      details: { email: user.email, role: user.role },
    },
  });

  return user;
};

export const loginUser = async (input: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase().trim() },
  });

  if (!user || !user.isActive) {
    throw new AppError('Invalid email or password', 401);
  }

  const isValid = await comparePassword(input.password, user.password);
  if (!isValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user.id,
      details: { email: user.email, role: user.role },
    },
  });

  const { password: _password, ...safeUser } = user;
  return { user: safeUser, token };
};

export const registerUser = async (input: RegisterInput) => {
  const user = await createUserAccount(input, Role.OPERATOR, 'USER_REGISTER');

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return { user, token };
};

export const createManagedUser = async (input: AdminCreateUserInput, actorId: string) => {
  return createUserAccount(input, input.role, 'USER_CREATED_BY_ADMIN', actorId);
};

export const getUserProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      employeeId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
};

export const listOperatorsAndUsers = async (role?: Role) => {
  return prisma.user.findMany({
    where: role ? { role } : undefined,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      employeeId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          inspections: true,
          accessPasses: true,
          maintenanceReports: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const toggleUserActiveStatus = async (userId: string, isActive: boolean) => {
  return prisma.user.update({
    where: { id: userId },
    data: { isActive },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      employeeId: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};
