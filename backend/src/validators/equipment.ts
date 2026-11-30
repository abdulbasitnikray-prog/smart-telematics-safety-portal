import { z } from 'zod';

export const createEquipmentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  code: z.string().min(2, 'Code must be at least 2 characters').toUpperCase(),
  category: z.string().min(2, 'Category is required'),
  location: z.string().min(2, 'Location is required'),
  manufacturer: z.string().min(2, 'Manufacturer is required'),
  model: z.string().min(1, 'Model is required'),
  serialNumber: z.string().min(3, 'Serial number must be at least 3 characters'),
  checklistId: z.string().uuid('Invalid checklist ID').optional(),
  description: z.string().optional(),
  imageUrl: z.string().url('Invalid image URL').optional(),
});

export const updateEquipmentSchema = createEquipmentSchema.partial();

export const updateStatusSchema = z.object({
  status: z.enum(['OPERATIONAL', 'OUT_OF_SERVICE', 'UNDER_MAINTENANCE']),
  reason: z.string().optional(),
});

export type CreateEquipmentInput = z.infer<typeof createEquipmentSchema>;
export type UpdateEquipmentInput = z.infer<typeof updateEquipmentSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
