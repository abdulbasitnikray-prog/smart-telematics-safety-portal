import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { validate } from '../middleware/validate';
import {
  adminCreateUserSchema,
  loginSchema,
  registerSchema,
} from '../validators/auth';

const router = Router();

router.post('/login', validate(loginSchema), authController.login);
router.post('/register', validate(registerSchema), authController.register);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);
router.post('/users', authenticate, authorize('ADMIN'), validate(adminCreateUserSchema), authController.createUser);
router.get('/users', authenticate, authorize('ADMIN', 'SUPERVISOR'), authController.listUsers);
router.put(
  '/users/:id/status',
  authenticate,
  authorize('ADMIN', 'SUPERVISOR'),
  authController.updateUserStatus,
);

export default router;
