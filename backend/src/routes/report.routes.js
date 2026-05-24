import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireAnyPermission, requirePermission } from '../middleware/requirePermission.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import {
  listReports,
  getReport,
  createReport,
  updateReport,
  grantConsent,
  revokeConsent,
  listMyConsents,
  reportCreateSchema,
  reportUpdateSchema,
  consentGrantSchema,
} from '../controllers/reportController.js';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  requireAnyPermission('care-reports-read-own', 'care-reports-read-assigned', 'care-reports-read-consented'),
  listReports
);
router.get(
  '/:id',
  requireAnyPermission('care-reports-read-own', 'care-reports-read-assigned', 'care-reports-read-consented'),
  getReport
);
router.post('/', writeLimiter, requirePermission('care-reports-write'), validate(reportCreateSchema), createReport);
router.patch('/:id', writeLimiter, requirePermission('care-reports-write'), validate(reportUpdateSchema), updateReport);

// Consent — only members own the data they consent over.
router.get('/consents/mine', requirePermission('care-reports-grant-consent'), listMyConsents);
router.post(
  '/consents',
  writeLimiter,
  requirePermission('care-reports-grant-consent'),
  validate(consentGrantSchema),
  grantConsent
);
router.delete(
  '/consents/:id',
  writeLimiter,
  requirePermission('care-reports-grant-consent'),
  revokeConsent
);

export default router;
