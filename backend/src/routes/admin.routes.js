import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import {
  createDoctor,
  createNurse,
  createLab,
  listNurses,
  listAuditLogs,
  adminStats,
  doctorCreateSchema,
  nurseCreateSchema,
  labCreateSchema,
} from '../controllers/adminController.js';

const router = Router();
router.use(requireAuth);

router.get('/stats', requirePermission('care-users-read'), adminStats);

router.post(
  '/doctors',
  writeLimiter,
  requirePermission('care-doctors-manage'),
  validate(doctorCreateSchema),
  createDoctor
);
router.post(
  '/nurses',
  writeLimiter,
  requirePermission('care-nurses-manage'),
  validate(nurseCreateSchema),
  createNurse
);
router.get('/nurses', requirePermission('care-nurses-read'), listNurses);
router.post(
  '/labs',
  writeLimiter,
  requirePermission('care-labs-manage'),
  validate(labCreateSchema),
  createLab
);

router.get('/audit', requirePermission('care-audit-read'), listAuditLogs);

export default router;
