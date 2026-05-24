import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import {
  listUsers,
  getUser,
  createUser,
  updateUser,
  setUserRole,
  deactivateUser,
  listUsersQuery,
  createUserSchema,
  updateUserSchema,
  setRoleSchema,
} from '../controllers/userController.js';

const router = Router();
router.use(requireAuth);

router.get('/', requirePermission('care-users-read'), validate(listUsersQuery, 'query'), listUsers);
router.get('/:id', requirePermission('care-users-read'), getUser);
router.post('/', writeLimiter, requirePermission('care-users-write'), validate(createUserSchema), createUser);
router.patch('/:id', writeLimiter, requirePermission('care-users-write'), validate(updateUserSchema), updateUser);
router.patch('/:id/role', writeLimiter, requirePermission('care-users-set-role'), validate(setRoleSchema), setUserRole);
router.delete('/:id', writeLimiter, requirePermission('care-users-delete'), deactivateUser);

export default router;
