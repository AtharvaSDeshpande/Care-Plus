import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import {
  todayAll,
  listAll,
  bookOnBehalf,
  checkIn,
  reschedule,
  cancel,
  doctorSchedule,
  bookForMemberSchema,
} from '../controllers/receptionistController.js';

const router = Router();
router.use(requireAuth);

router.get('/today', requirePermission('care-bookings-read-all'), todayAll);
router.get('/bookings', requirePermission('care-bookings-read-all'), listAll);
router.post(
  '/bookings',
  writeLimiter,
  requirePermission('care-bookings-create-onbehalf'),
  validate(bookForMemberSchema),
  bookOnBehalf
);
router.post('/bookings/:id/check-in', writeLimiter, requirePermission('care-bookings-checkin'), checkIn);
router.patch('/bookings/:id/reschedule', writeLimiter, requirePermission('care-bookings-manage'), reschedule);
router.post('/bookings/:id/cancel', writeLimiter, requirePermission('care-bookings-manage'), cancel);

router.get('/doctors/:doctorId/schedule', requirePermission('care-bookings-read-all'), doctorSchedule);

export default router;
