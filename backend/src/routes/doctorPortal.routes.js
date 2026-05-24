import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requirePermission } from '../middleware/requirePermission.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import {
  summary,
  todaysAppointments,
  upcomingAppointments,
  pastAppointments,
  patientsList,
  patientView,
  writeBookingNotes,
  writeNoteSchema,
} from '../controllers/doctorPortalController.js';

const router = Router();
router.use(requireAuth);

router.get('/summary', requirePermission('care-bookings-read-own'), summary);
router.get('/appointments/today', requirePermission('care-bookings-read-own'), todaysAppointments);
router.get('/appointments/upcoming', requirePermission('care-bookings-read-own'), upcomingAppointments);
router.get('/appointments/past', requirePermission('care-bookings-read-own'), pastAppointments);
router.get('/patients', requirePermission('care-patients-read-mine'), patientsList);
router.get('/patients/:id', requirePermission('care-patients-read-mine'), patientView);

router.post(
  '/bookings/:id/notes',
  writeLimiter,
  requirePermission('care-notes-write'),
  validate(writeNoteSchema),
  writeBookingNotes
);

export default router;
