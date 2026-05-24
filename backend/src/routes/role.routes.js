import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import { listRoles, listPermissions } from '../controllers/roleController.js';

const router = Router();
router.use(requireAuth);

router.get('/', requirePermission('care-roles-read'), listRoles);
router.get('/permissions', requirePermission('care-roles-read'), listPermissions);

export default router;
