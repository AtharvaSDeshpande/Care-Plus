import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import {
  listPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  journalCreateSchema,
  journalUpdateSchema,
} from '../controllers/journalController.js';

const router = Router();
router.use(requireAuth);

router.get('/', requirePermission('care-journal-read'), listPosts);
router.get('/:slug', requirePermission('care-journal-read'), getPost);
router.post('/', writeLimiter, requirePermission('care-journal-moderate'), validate(journalCreateSchema), createPost);
router.patch(
  '/:slug',
  writeLimiter,
  requirePermission('care-journal-moderate'),
  validate(journalUpdateSchema),
  updatePost
);
router.delete('/:slug', writeLimiter, requirePermission('care-journal-moderate'), deletePost);

export default router;
