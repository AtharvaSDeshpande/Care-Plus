import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import { pendingSamples, completedReports, labSummary } from '../controllers/labPortalController.js';

const router = Router();
router.use(requireAuth);

router.get('/summary', requirePermission('care-bookings-read-own'), labSummary);
router.get('/pending', requirePermission('care-bookings-read-own'), pendingSamples);
router.get('/reports', requirePermission('care-reports-read-assigned'), completedReports);

export default router;
