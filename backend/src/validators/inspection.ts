import { z } from 'zod';

export const inspectionResponseSchema = z.object({
  checklistItemId: z.string().uuid('Invalid checklist item ID'),
  answer: z.enum(['YES', 'NO', 'NA']),
  remarks: z.string().optional(),
});

export const submitInspectionSchema = z.object({
  equipmentId: z.string().uuid('Invalid equipment ID'),
  checklistId: z.string().uuid('Invalid checklist ID'),
  responses: z.array(inspectionResponseSchema).min(1, 'At least one response is required'),
  notes: z.string().optional(),
});

export type SubmitInspectionInput = z.infer<typeof submitInspectionSchema>;
