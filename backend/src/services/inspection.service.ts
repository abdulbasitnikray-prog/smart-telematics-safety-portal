import { InspectionStatus } from '@prisma/client';
import { prisma } from '../config/database';
import { env } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import { generatePassCode, getPassExpiry } from '../utils/accessPass';
import { SubmitInspectionInput } from '../validators/inspection';

export const submitInspection = async (operatorId: string, input: SubmitInspectionInput) => {
  const equipment = await prisma.equipment.findUnique({
    where: { id: input.equipmentId },
  });

  if (!equipment) {
    throw new AppError('Equipment not found', 404);
  }

  if (equipment.status === 'OUT_OF_SERVICE') {
    throw new AppError(
      'Cannot inspect or issue an access pass for OUT_OF_SERVICE equipment. Contact supervisor.',
      400,
    );
  }

  if (equipment.status === 'UNDER_MAINTENANCE') {
    throw new AppError(
      'Equipment is currently UNDER_MAINTENANCE and cannot be cleared for operation.',
      400,
    );
  }

  const checklist = await prisma.checklist.findUnique({
    where: { id: input.checklistId },
    include: { items: true },
  });

  if (!checklist) {
    throw new AppError('Checklist not found', 404);
  }

  const itemMap = new Map(checklist.items.map((item) => [item.id, item]));
  const responseMap = new Map(input.responses.map((r) => [r.checklistItemId, r]));

  // Validate all required checklist items are answered
  for (const item of checklist.items) {
    if (item.isRequired && !responseMap.has(item.id)) {
      throw new AppError(`Missing required answer for checklist item: "${item.question}"`, 422);
    }
  }

  // Evaluate safety outcome
  let hasCriticalFailure = false;
  let hasRequiredFailure = false;
  const failedItems: string[] = [];

  for (const resp of input.responses) {
    const item = itemMap.get(resp.checklistItemId);
    if (!item) {
      throw new AppError(`Invalid checklist item ID: ${resp.checklistItemId}`, 400);
    }
    if (resp.answer === 'NO') {
      failedItems.push(item.question);
      if (item.isCritical) {
        hasCriticalFailure = true;
      } else if (item.isRequired) {
        hasRequiredFailure = true;
      }
    }
  }

  const inspectionStatus: InspectionStatus =
    hasCriticalFailure || hasRequiredFailure ? 'FAILED' : 'PASSED';

  const result = await prisma.$transaction(async (tx) => {
    const inspection = await tx.inspection.create({
      data: {
        equipmentId: equipment.id,
        operatorId,
        checklistId: checklist.id,
        status: inspectionStatus,
        startedAt: new Date(),
        completedAt: new Date(),
        notes: input.notes,
        responses: {
          create: input.responses.map((r) => ({
            checklistItemId: r.checklistItemId,
            answer: r.answer,
            remarks: r.remarks,
          })),
        },
      },
      include: {
        responses: {
          include: { checklistItem: true },
        },
        equipment: true,
        operator: { select: { id: true, name: true, email: true, employeeId: true } },
        checklist: true,
      },
    });

    let accessPass = null;

    if (hasCriticalFailure) {
      // Critical failure automatically locks equipment OUT_OF_SERVICE
      await tx.equipment.update({
        where: { id: equipment.id },
        data: { status: 'OUT_OF_SERVICE' },
      });

      await tx.auditLog.create({
        data: {
          userId: operatorId,
          action: 'CRITICAL_INSPECTION_FAILURE',
          entityType: 'Equipment',
          entityId: equipment.id,
          details: {
            inspectionId: inspection.id,
            equipmentCode: equipment.code,
            failedItems,
          },
        },
      });
    } else if (inspectionStatus === 'PASSED') {
      accessPass = await tx.accessPass.create({
        data: {
          inspectionId: inspection.id,
          equipmentId: equipment.id,
          operatorId,
          passCode: generatePassCode(equipment.code),
          status: 'ACTIVE',
          expiresAt: getPassExpiry(env.ACCESS_PASS_DURATION_HOURS),
        },
        include: {
          equipment: true,
          operator: { select: { id: true, name: true, email: true, employeeId: true } },
        },
      });

      await tx.auditLog.create({
        data: {
          userId: operatorId,
          action: 'ACCESS_PASS_ISSUED',
          entityType: 'AccessPass',
          entityId: accessPass.id,
          details: {
            passCode: accessPass.passCode,
            equipmentCode: equipment.code,
            expiresAt: accessPass.expiresAt,
          },
        },
      });
    }

    return {
      inspection: {
        ...inspection,
        accessPass,
      },
      accessPass,
      equipmentDisabled: hasCriticalFailure,
      failedItems,
    };
  });

  return result;
};

export const listInspections = async (filters?: {
  status?: InspectionStatus;
  equipmentId?: string;
  operatorId?: string;
}) => {
  return prisma.inspection.findMany({
    where: {
      status: filters?.status,
      equipmentId: filters?.equipmentId,
      operatorId: filters?.operatorId,
    },
    include: {
      equipment: { select: { id: true, name: true, code: true, category: true, status: true } },
      operator: { select: { id: true, name: true, email: true, employeeId: true } },
      checklist: { select: { id: true, name: true } },
      accessPass: true,
    },
    orderBy: { startedAt: 'desc' },
  });
};

export const getInspectionById = async (id: string) => {
  const inspection = await prisma.inspection.findUnique({
    where: { id },
    include: {
      equipment: true,
      operator: { select: { id: true, name: true, email: true, employeeId: true } },
      checklist: true,
      responses: {
        include: { checklistItem: true },
        orderBy: { checklistItem: { orderIndex: 'asc' } },
      },
      accessPass: true,
    },
  });

  if (!inspection) {
    throw new AppError('Inspection not found', 404);
  }
  return inspection;
};

export const getInspectionsByOperator = async (operatorId: string) => {
  return listInspections({ operatorId });
};

export const getInspectionsByEquipment = async (equipmentId: string) => {
  return listInspections({ equipmentId });
};
