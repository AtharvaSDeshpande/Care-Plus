import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import { listDoctors } from '../controllers/doctorController.js';

const router = Router();
router.use(requireAuth);

router.get('/', requirePermission('care-doctors-read'), listDoctors);

export default router;
