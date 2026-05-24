import { Router } from 'express';
import auth from './auth.routes.js';
import users from './user.routes.js';
import roles from './role.routes.js';
import reports from './report.routes.js';
import bookings from './booking.routes.js';
import quizzes from './quiz.routes.js';
import journal from './journal.routes.js';
import doctors from './doctor.routes.js';
import labs from './lab.routes.js';
import dashboard from './dashboard.routes.js';
import spark from './spark.routes.js';
import clinics from './clinic.routes.js';
import admin from './admin.routes.js';
import doctorPortal from './doctorPortal.routes.js';
import receptionist from './receptionist.routes.js';
import labPortal from './labPortal.routes.js';

const router = Router();

// Core
router.use('/auth', auth);
router.use('/users', users);
router.use('/roles', roles);
router.use('/reports', reports);
router.use('/bookings', bookings);

// Editorial
router.use('/quizzes', quizzes);
router.use('/journal', journal);
router.use('/spark', spark);

// Provider directory
router.use('/doctors', doctors);
router.use('/labs', labs);

// Member dashboards + catalogue
router.use('/dashboard', dashboard);
router.use('/catalogue', clinics);

// Role-specific portals
router.use('/admin', admin);
router.use('/doctor', doctorPortal);
router.use('/lab', labPortal);
router.use('/reception', receptionist);

export default router;
