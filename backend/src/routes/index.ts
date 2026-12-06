import { Router } from 'express';
import authRoutes from './auth.routes';
import equipmentRoutes from './equipment.routes';
import checklistRoutes from './checklist.routes';
import inspectionRoutes from './inspection.routes';
import accessPassRoutes from './accessPass.routes';
import maintenanceRoutes from './maintenance.routes';
import dashboardRoutes from './dashboard.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    status: 'OK',
    service: 'Smart Telematics & Equipment Safety Compliance Portal API',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/equipment', equipmentRoutes);
router.use('/checklists', checklistRoutes);
router.use('/inspections', inspectionRoutes);
router.use('/access-passes', accessPassRoutes);
router.use('/maintenance', maintenanceRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
