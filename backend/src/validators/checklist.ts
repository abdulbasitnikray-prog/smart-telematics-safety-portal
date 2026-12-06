import { z } from 'zod';

export const checklistItemSchema = z.object({
  question: z.string().min(5, 'Question must be at least 5 characters'),
  isCritical: z.boolean().default(false),
  orderIndex: z.number().int().min(1),
  isRequired: z.boolean().default(true),
});

export const createChecklistSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().optional(),
  equipmentCategory: z.string().min(2, 'Equipment category is required'),
  items: z.array(checklistItemSchema).min(1, 'At least one checklist item is required'),
});

export const updateChecklistSchema = createChecklistSchema.partial();

export type CreateChecklistInput = z.infer<typeof createChecklistSchema>;
export type UpdateChecklistInput = z.infer<typeof updateChecklistSchema>;
