import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import {
  listQuizzes,
  getQuiz,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  quizCreateSchema,
  quizUpdateSchema,
} from '../controllers/quizController.js';

const router = Router();
router.use(requireAuth);

router.get('/', requirePermission('care-quizzes-read'), listQuizzes);
router.get('/:id', requirePermission('care-quizzes-read'), getQuiz);
router.post('/', writeLimiter, requirePermission('care-quizzes-moderate'), validate(quizCreateSchema), createQuiz);
router.patch('/:id', writeLimiter, requirePermission('care-quizzes-moderate'), validate(quizUpdateSchema), updateQuiz);
router.delete('/:id', writeLimiter, requirePermission('care-quizzes-moderate'), deleteQuiz);

export default router;
