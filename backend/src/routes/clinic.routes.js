import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { listClinics, listVisitTypes, getBookingOptions } from '../controllers/clinicController.js';

const router = Router();
router.use(requireAuth);

router.get('/clinics', listClinics);
router.get('/visit-types', listVisitTypes);
router.get('/booking-options', getBookingOptions);

export default router;
