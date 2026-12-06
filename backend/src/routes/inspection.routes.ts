import { Router } from 'express';
import * as inspectionController from '../controllers/inspection.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { submitInspectionSchema } from '../validators/inspection';

const router = Router();

router.use(authenticate);

router.post('/', validate(submitInspectionSchema), inspectionController.submitInspection);
router.get('/', inspectionController.listInspections);
router.get('/operator/:operatorId', inspectionController.getInspectionsByOperator);
router.get('/equipment/:equipmentId', inspectionController.getInspectionsByEquipment);
router.get('/:id', inspectionController.getInspectionById);

export default router;
