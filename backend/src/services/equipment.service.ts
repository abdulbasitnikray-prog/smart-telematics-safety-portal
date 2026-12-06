import { EquipmentStatus } from '@prisma/client';
import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { CreateEquipmentInput, UpdateEquipmentInput } from '../validators/equipment';

export const createEquipment = async (input: CreateEquipmentInput, userId?: string) => {
  const equipment = await prisma.equipment.create({
    data: {
      name: input.name,
      code: input.code.toUpperCase(),
      category: input.category,
      location: input.location,
      manufacturer: input.manufacturer,
      model: input.model,
      serialNumber: input.serialNumber,
      checklistId: input.checklistId || null,
      description: input.description,
      imageUrl: input.imageUrl,
    },
    include: {
      checklist: {
        include: { items: { orderBy: { orderIndex: 'asc' } } },
      },
    },
  });

  if (userId) {
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'EQUIPMENT_CREATED',
        entityType: 'Equipment',
        entityId: equipment.id,
        details: { code: equipment.code, name: equipment.name },
      },
    });
  }

  return equipment;
};

export const listEquipment = async (filters?: {
  status?: EquipmentStatus;
  category?: string;
  search?: string;
}) => {
  const where: Record<string, unknown> = {};
  if (filters?.status) where.status = filters.status;
  if (filters?.category) where.category = filters.category;
  if (filters?.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { code: { contains: filters.search, mode: 'insensitive' } },
      { location: { contains: filters.search, mode: 'insensitive' } },
      { serialNumber: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  return prisma.equipment.findMany({
    where,
    include: {
      checklist: {
        select: { id: true, name: true, equipmentCategory: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getEquipmentById = async (id: string) => {
  const equipment = await prisma.equipment.findUnique({
    where: { id },
    include: {
      checklist: {
        include: {
          items: { orderBy: { orderIndex: 'asc' } },
        },
      },
      inspections: {
        take: 10,
        orderBy: { startedAt: 'desc' },
        include: {
          operator: { select: { id: true, name: true, employeeId: true } },
        },
      },
      maintenanceReports: {
        take: 10,
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!equipment) {
    throw new AppError('Equipment not found', 404);
  }
  return equipment;
};

export const getEquipmentByCode = async (code: string) => {
  const normalizedCode = decodeURIComponent(code).trim().toUpperCase();
  const equipment = await prisma.equipment.findUnique({
    where: { code: normalizedCode },
    include: {
      checklist: {
        include: {
          items: { orderBy: { orderIndex: 'asc' } },
        },
      },
    },
  });

  if (!equipment) {
    throw new AppError(`Equipment with code "${normalizedCode}" not found`, 404);
  }
  return equipment;
};

export const updateEquipment = async (id: string, input: UpdateEquipmentInput, userId?: string) => {
  const existing = await prisma.equipment.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Equipment not found', 404);
  }

  const updated = await prisma.equipment.update({
    where: { id },
    data: {
      ...input,
      code: input.code ? input.code.toUpperCase() : undefined,
    },
    include: {
      checklist: true,
    },
  });

  if (userId) {
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'EQUIPMENT_UPDATED',
        entityType: 'Equipment',
        entityId: id,
        details: { code: updated.code },
      },
    });
  }

  return updated;
};

export const updateEquipmentStatus = async (
  id: string,
  status: EquipmentStatus,
  reason?: string,
  userId?: string,
) => {
  const existing = await prisma.equipment.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Equipment not found', 404);
  }

  const updated = await prisma.equipment.update({
    where: { id },
    data: { status },
  });

  if (userId) {
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'EQUIPMENT_STATUS_CHANGED',
        entityType: 'Equipment',
        entityId: id,
        details: { previousStatus: existing.status, newStatus: status, reason },
      },
    });
  }

  return updated;
};

export const deleteEquipment = async (id: string) => {
  const existing = await prisma.equipment.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Equipment not found', 404);
  }
  await prisma.equipment.delete({ where: { id } });
  return { deleted: true };
};
