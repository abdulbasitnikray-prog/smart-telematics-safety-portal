import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';

const router = Router();

router.use(authenticate);
router.use(authorize('ADMIN', 'SUPERVISOR'));

router.get('/stats', dashboardController.getStats);
router.get('/equipment-status', dashboardController.getEquipmentStatus);
router.get('/inspection-trends', dashboardController.getInspectionTrends);
router.get('/common-problems', dashboardController.getCommonProblems);

export default router;
