import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import { getDailySpark } from '../controllers/spark.js';

const router = Router();
router.use(requireAuth);
router.get('/today', requirePermission('care-quizzes-read'), getDailySpark);

export default router;
