import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { CreateChecklistInput, UpdateChecklistInput } from '../validators/checklist';

export const createChecklist = async (input: CreateChecklistInput) => {
  return prisma.checklist.create({
    data: {
      name: input.name,
      description: input.description,
      equipmentCategory: input.equipmentCategory,
      items: {
        create: input.items.map((item) => ({
          question: item.question,
          isCritical: item.isCritical,
          orderIndex: item.orderIndex,
          isRequired: item.isRequired,
        })),
      },
    },
    include: {
      items: { orderBy: { orderIndex: 'asc' } },
    },
  });
};

export const listChecklists = async () => {
  return prisma.checklist.findMany({
    include: {
      items: { orderBy: { orderIndex: 'asc' } },
      _count: {
        select: {
          items: true,
          equipment: true,
          inspections: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getChecklistById = async (id: string) => {
  const checklist = await prisma.checklist.findUnique({
    where: { id },
    include: {
      items: { orderBy: { orderIndex: 'asc' } },
      equipment: { select: { id: true, name: true, code: true } },
    },
  });
  if (!checklist) {
    throw new AppError('Checklist not found', 404);
  }
  return checklist;
};

export const updateChecklist = async (id: string, input: UpdateChecklistInput) => {
  const existing = await prisma.checklist.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Checklist not found', 404);
  }

  return prisma.$transaction(async (tx) => {
    if (input.items) {
      await tx.checklistItem.deleteMany({ where: { checklistId: id } });
    }

    return tx.checklist.update({
      where: { id },
      data: {
        name: input.name,
        description: input.description,
        equipmentCategory: input.equipmentCategory,
        items: input.items
          ? {
              create: input.items.map((item) => ({
                question: item.question,
                isCritical: item.isCritical,
                orderIndex: item.orderIndex,
                isRequired: item.isRequired,
              })),
            }
          : undefined,
      },
      include: {
        items: { orderBy: { orderIndex: 'asc' } },
      },
    });
  });
};

export const addChecklistItem = async (
  checklistId: string,
  item: { question: string; isCritical: boolean; orderIndex: number; isRequired: boolean },
) => {
  const existing = await prisma.checklist.findUnique({ where: { id: checklistId } });
  if (!existing) {
    throw new AppError('Checklist not found', 404);
  }

  return prisma.checklistItem.create({
    data: {
      checklistId,
      question: item.question,
      isCritical: item.isCritical,
      orderIndex: item.orderIndex,
      isRequired: item.isRequired,
    },
  });
};

export const deleteChecklist = async (id: string) => {
  const existing = await prisma.checklist.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Checklist not found', 404);
  }
  await prisma.checklist.delete({ where: { id } });
  return { deleted: true };
};
