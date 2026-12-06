import { z } from 'zod';

export const createMaintenanceReportSchema = z.object({
  equipmentId: z.string().uuid('Invalid equipment ID'),
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
});

export const updateMaintenanceReportSchema = z.object({
  status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  resolution: z.string().optional(),
});

export type CreateMaintenanceReportInput = z.infer<typeof createMaintenanceReportSchema>;
export type UpdateMaintenanceReportInput = z.infer<typeof updateMaintenanceReportSchema>;
