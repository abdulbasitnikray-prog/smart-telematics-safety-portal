import { Router } from 'express';
import * as equipmentController from '../controllers/equipment.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { validate } from '../middleware/validate';
import {
  createEquipmentSchema,
  updateEquipmentSchema,
  updateStatusSchema,
} from '../validators/equipment';

const router = Router();

router.use(authenticate);

router.get('/', equipmentController.listEquipment);
router.get('/code/:code', equipmentController.getEquipmentByCode);
router.get('/:id', equipmentController.getEquipmentById);

router.post(
  '/',
  authorize('ADMIN', 'SUPERVISOR'),
  validate(createEquipmentSchema),
  equipmentController.createEquipment,
);

router.put(
  '/:id',
  authorize('ADMIN', 'SUPERVISOR'),
  validate(updateEquipmentSchema),
  equipmentController.updateEquipment,
);

router.put(
  '/:id/status',
  authorize('ADMIN', 'SUPERVISOR'),
  validate(updateStatusSchema),
  equipmentController.updateEquipmentStatus,
);

router.delete('/:id', authorize('ADMIN'), equipmentController.deleteEquipment);

export default router;
