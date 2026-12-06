import { Router } from 'express';
import * as checklistController from '../controllers/checklist.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { validate } from '../middleware/validate';
import {
  createChecklistSchema,
  updateChecklistSchema,
  checklistItemSchema,
} from '../validators/checklist';

const router = Router();

router.use(authenticate);

router.get('/', checklistController.listChecklists);
router.get('/:id', checklistController.getChecklistById);

router.post(
  '/',
  authorize('ADMIN', 'SUPERVISOR'),
  validate(createChecklistSchema),
  checklistController.createChecklist,
);

router.put(
  '/:id',
  authorize('ADMIN', 'SUPERVISOR'),
  validate(updateChecklistSchema),
  checklistController.updateChecklist,
);

router.post(
  '/:id/items',
  authorize('ADMIN', 'SUPERVISOR'),
  validate(checklistItemSchema),
  checklistController.addChecklistItem,
);

router.delete('/:id', authorize('ADMIN', 'SUPERVISOR'), checklistController.deleteChecklist);

export default router;
