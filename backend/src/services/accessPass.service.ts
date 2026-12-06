import { AccessPassStatus } from '@prisma/client';
import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';

export const listAccessPasses = async (filters?: {
  status?: AccessPassStatus;
  operatorId?: string;
  equipmentId?: string;
}) => {
  // Auto-mark expired passes
  await prisma.accessPass.updateMany({
    where: {
      status: 'ACTIVE',
      expiresAt: { lt: new Date() },
    },
    data: { status: 'EXPIRED' },
  });

  return prisma.accessPass.findMany({
    where: {
      status: filters?.status,
      operatorId: filters?.operatorId,
      equipmentId: filters?.equipmentId,
    },
    include: {
      equipment: { select: { id: true, name: true, code: true, location: true, status: true } },
      operator: { select: { id: true, name: true, email: true, employeeId: true } },
      inspection: { select: { id: true, status: true, completedAt: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getAccessPassById = async (id: string) => {
  const pass = await prisma.accessPass.findUnique({
    where: { id },
    include: {
      equipment: true,
      operator: { select: { id: true, name: true, email: true, employeeId: true } },
      inspection: {
        include: {
          responses: { include: { checklistItem: true } },
        },
      },
    },
  });

  if (!pass) {
    throw new AppError('Access pass not found', 404);
  }

  if (pass.status === 'ACTIVE' && pass.expiresAt < new Date()) {
    return prisma.accessPass.update({
      where: { id },
      data: { status: 'EXPIRED' },
      include: {
        equipment: true,
        operator: { select: { id: true, name: true, email: true, employeeId: true } },
        inspection: true,
      },
    });
  }

  return pass;
};

export const verifyAccessPass = async (passCode: string) => {
  const pass = await prisma.accessPass.findUnique({
    where: { passCode: passCode.trim() },
    include: {
      equipment: true,
      operator: { select: { id: true, name: true, email: true, employeeId: true } },
    },
  });

  if (!pass) {
    throw new AppError('Access pass not found', 404);
  }

  const isExpired = pass.expiresAt < new Date();
  if (pass.status === 'ACTIVE' && isExpired) {
    await prisma.accessPass.update({
      where: { id: pass.id },
      data: { status: 'EXPIRED' },
    });
    return { valid: false, reason: 'Access pass has expired', pass: { ...pass, status: 'EXPIRED' } };
  }

  if (pass.status !== 'ACTIVE') {
    return { valid: false, reason: `Access pass is ${pass.status}`, pass };
  }

  if (pass.equipment.status !== 'OPERATIONAL') {
    return { valid: false, reason: `Equipment is ${pass.equipment.status}`, pass };
  }

  return { valid: true, pass };
};

export const revokeAccessPass = async (id: string, userId?: string) => {
  const pass = await prisma.accessPass.findUnique({ where: { id } });
  if (!pass) {
    throw new AppError('Access pass not found', 404);
  }

  const updated = await prisma.accessPass.update({
    where: { id },
    data: { status: 'REVOKED' },
    include: {
      equipment: true,
      operator: { select: { id: true, name: true, email: true, employeeId: true } },
    },
  });

  if (userId) {
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'ACCESS_PASS_REVOKED',
        entityType: 'AccessPass',
        entityId: id,
        details: { passCode: pass.passCode },
      },
    });
  }

  return updated;
};
