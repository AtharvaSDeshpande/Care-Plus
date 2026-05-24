import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission, requireAnyPermission } from '../middleware/requirePermission.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import {
  listBookings,
  createBooking,
  getBooking,
  updateBooking,
  bookingCreateSchema,
  bookingUpdateSchema,
} from '../controllers/bookingController.js';

const router = Router();
router.use(requireAuth);

router.get('/', requirePermission('care-bookings-read-own'), listBookings);
router.get('/:id', requirePermission('care-bookings-read-own'), getBooking);
router.post('/', writeLimiter, requirePermission('care-bookings-write'), validate(bookingCreateSchema), createBooking);
router.patch(
  '/:id',
  writeLimiter,
  requireAnyPermission('care-bookings-manage', 'care-bookings-fulfil'),
  validate(bookingUpdateSchema),
  updateBooking
);

export default router;
