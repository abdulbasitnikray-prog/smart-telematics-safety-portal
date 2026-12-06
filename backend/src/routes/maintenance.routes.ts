import { Router } from 'express';
import * as maintenanceController from '../controllers/maintenance.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { validate } from '../middleware/validate';
import {
  createMaintenanceReportSchema,
  updateMaintenanceReportSchema,
} from '../validators/maintenance';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  validate(createMaintenanceReportSchema),
  maintenanceController.createMaintenanceReport,
);
router.get('/', maintenanceController.listMaintenanceReports);
router.put(
  '/:id',
  authorize('ADMIN', 'SUPERVISOR'),
  validate(updateMaintenanceReportSchema),
  maintenanceController.updateMaintenanceReport,
);

export default router;
