import { MaintenancePriority, MaintenanceStatus } from '@prisma/client';
import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import {
  CreateMaintenanceReportInput,
  UpdateMaintenanceReportInput,
} from '../validators/maintenance';

export const createMaintenanceReport = async (
  reportedById: string,
  input: CreateMaintenanceReportInput,
) => {
  const equipment = await prisma.equipment.findUnique({ where: { id: input.equipmentId } });
  if (!equipment) {
    throw new AppError('Equipment not found', 404);
  }

  return prisma.$transaction(async (tx) => {
    const report = await tx.maintenanceReport.create({
      data: {
        equipmentId: input.equipmentId,
        reportedById,
        title: input.title,
        description: input.description,
        priority: input.priority as MaintenancePriority,
        status: 'OPEN',
      },
      include: {
        equipment: { select: { id: true, name: true, code: true, status: true } },
        reportedBy: { select: { id: true, name: true, email: true, employeeId: true } },
      },
    });

    if (input.priority === 'CRITICAL' && equipment.status === 'OPERATIONAL') {
      await tx.equipment.update({
        where: { id: equipment.id },
        data: { status: 'OUT_OF_SERVICE' },
      });
    }

    await tx.auditLog.create({
      data: {
        userId: reportedById,
        action: 'MAINTENANCE_REPORT_CREATED',
        entityType: 'MaintenanceReport',
        entityId: report.id,
        details: { equipmentCode: equipment.code, priority: input.priority },
      },
    });

    return report;
  });
};

export const listMaintenanceReports = async (filters?: {
  status?: MaintenanceStatus;
  priority?: MaintenancePriority;
  equipmentId?: string;
}) => {
  return prisma.maintenanceReport.findMany({
    where: {
      status: filters?.status,
      priority: filters?.priority,
      equipmentId: filters?.equipmentId,
    },
    include: {
      equipment: { select: { id: true, name: true, code: true, location: true, status: true } },
      reportedBy: { select: { id: true, name: true, email: true, employeeId: true } },
      resolvedBy: { select: { id: true, name: true, email: true, employeeId: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const updateMaintenanceReport = async (
  id: string,
  userId: string,
  input: UpdateMaintenanceReportInput,
) => {
  const existing = await prisma.maintenanceReport.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Maintenance report not found', 404);
  }

  const isResolving = input.status === 'RESOLVED';

  return prisma.$transaction(async (tx) => {
    const updated = await tx.maintenanceReport.update({
      where: { id },
      data: {
        status: input.status,
        priority: input.priority,
        resolution: input.resolution,
        resolvedById: isResolving ? userId : existing.resolvedById,
        resolvedAt: isResolving ? new Date() : existing.resolvedAt,
      },
      include: {
        equipment: { select: { id: true, name: true, code: true, status: true } },
        reportedBy: { select: { id: true, name: true, email: true, employeeId: true } },
        resolvedBy: { select: { id: true, name: true, email: true, employeeId: true } },
      },
    });

    if (input.status === 'IN_PROGRESS') {
      await tx.equipment.update({
        where: { id: existing.equipmentId },
        data: { status: 'UNDER_MAINTENANCE' },
      });
    } else if (isResolving) {
      await tx.equipment.update({
        where: { id: existing.equipmentId },
        data: { status: 'OPERATIONAL' },
      });
    }

    return updated;
  });
};
