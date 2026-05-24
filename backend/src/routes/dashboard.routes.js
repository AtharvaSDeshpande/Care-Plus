import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import {
  getProfile,
  getVitals,
  getHealthScore,
  getBodySystems,
  getInsights,
  getStreak,
  getForgePlan,
  getPlateLog,
  getFamilyHub,
  getEmergency,
  getSettings,
  updateSubscription,
} from '../controllers/dashboardController.js';

const router = Router();
router.use(requireAuth);

router.get('/profile', getProfile);
router.get('/vitals', requirePermission('care-dashboard-read-own'), getVitals);
router.get('/health-score', requirePermission('care-dashboard-read-own'), getHealthScore);
router.get('/body-systems', requirePermission('care-dashboard-read-own'), getBodySystems);
router.get('/insights', requirePermission('care-dashboard-read-own'), getInsights);
router.get('/streak', requirePermission('care-dashboard-read-own'), getStreak);
router.get('/forge', requirePermission('care-dashboard-read-own'), getForgePlan);
router.get('/plate', requirePermission('care-dashboard-read-own'), getPlateLog);
router.get('/family-hub', requirePermission('care-dashboard-read-own'), getFamilyHub);
router.get('/emergency', getEmergency);
router.get('/settings', getSettings);
router.patch('/subscription', requirePermission('care-subscription-manage-own'), updateSubscription);

export default router;
