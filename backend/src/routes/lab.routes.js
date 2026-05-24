import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import { listLabs } from '../controllers/labController.js';

const router = Router();
router.use(requireAuth);
router.get('/', requirePermission('care-labs-read'), listLabs);

export default router;
