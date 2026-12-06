import { Router } from 'express';
import * as accessPassController from '../controllers/accessPass.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';

const router = Router();

router.use(authenticate);

router.get('/', accessPassController.listAccessPasses);
router.get('/verify/:passCode', accessPassController.verifyAccessPass);
router.get('/:id', accessPassController.getAccessPassById);
router.put(
  '/:id/revoke',
  authorize('ADMIN', 'SUPERVISOR'),
  accessPassController.revokeAccessPass,
);

export default router;
