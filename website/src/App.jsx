import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

import { AppLayout } from './components/layout/AppLayout.jsx';
import { ProtectedRoute } from './components/auth/ProtectedRoute.jsx';
import { useAuth } from './contexts/AuthContext.jsx';
import { homeForRole } from './utils/roleHome.js';

import Signup from './pages/Signup.jsx';
import Login from './pages/Login.jsx';

// Member-facing
import Landing from './pages/Landing.jsx';
import AuraDashboard from './pages/AuraDashboard.jsx';
import HealthVault from './pages/HealthVault.jsx';
import BookVisit from './pages/BookVisit.jsx';
import HealthInsights from './pages/HealthInsights.jsx';
import TalkToDoctor from './pages/TalkToDoctor.jsx';
import Emergency from './pages/Emergency.jsx';
import Pricing from './pages/Pricing.jsx';
import Settings from './pages/Settings.jsx';
import DailySpark from './pages/DailySpark.jsx';
import Journal from './pages/Journal.jsx';
import JournalPost from './pages/JournalPost.jsx';
import Forge from './pages/Forge.jsx';
import Plate from './pages/Plate.jsx';
import FamilyHub from './pages/FamilyHub.jsx';

// Admin (care-owner / care-admin)
import AdminUsers from './pages/AdminUsers.jsx';
import AdminDoctors from './pages/AdminDoctors.jsx';
import AdminNurses from './pages/AdminNurses.jsx';
import AdminLabs from './pages/AdminLabs.jsx';
import AdminAudit from './pages/AdminAudit.jsx';

// Role portals
import DoctorPortal from './pages/DoctorPortal.jsx';
import DoctorPatients from './pages/DoctorPatients.jsx';
import DoctorPatient from './pages/DoctorPatient.jsx';
import LabPortal from './pages/LabPortal.jsx';
import ReceptionistPortal from './pages/ReceptionistPortal.jsx';

/**
 * Root resolver — when an authed user lands on '/', send them to the home
 * page that matches their role. Unauthenticated visitors see the signup
 * page (first-visit redirect).
 */
const Root = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return null;
  if (!user) return <Navigate to="/signup" replace state={{ from: location.pathname }} />;
  // Members see the marketing landing; staff go to their portal home.
  if (user.role === 'care-member') return <Landing />;
  return <Navigate to={homeForRole(user.role)} replace />;
};

const protect = (children) => <ProtectedRoute>{children}</ProtectedRoute>;
const protectRoles = (roles, children) => (
  <ProtectedRoute role={roles}>{children}</ProtectedRoute>
);

export default function App() {
  return (
    <Routes>
      {/* Public auth pages (no app shell) */}
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />

      {/* App shell */}
      <Route element={<AppLayout />}>
        <Route path="/" element={<Root />} />

        {/* Member */}
        <Route path="/health" element={protect(<AuraDashboard />)} />
        <Route path="/reports" element={protect(<HealthVault />)} />
        <Route path="/book" element={protect(<BookVisit />)} />
        <Route path="/insights" element={protect(<HealthInsights />)} />
        <Route path="/talk-to-doctor" element={protect(<TalkToDoctor />)} />
        <Route path="/emergency" element={protect(<Emergency />)} />
        <Route path="/pricing" element={protect(<Pricing />)} />
        <Route path="/settings" element={protect(<Settings />)} />
        <Route path="/spark" element={protect(<DailySpark />)} />
        <Route path="/journal" element={protect(<Journal />)} />
        <Route path="/journal/:slug" element={protect(<JournalPost />)} />
        <Route path="/forge" element={protect(<Forge />)} />
        <Route path="/plate" element={protect(<Plate />)} />
        <Route path="/family" element={protect(<FamilyHub />)} />

        {/* Admin / Owner */}
        <Route path="/admin/users" element={protectRoles(['care-owner', 'care-admin'], <AdminUsers />)} />
        <Route path="/admin/doctors" element={protectRoles(['care-owner', 'care-admin'], <AdminDoctors />)} />
        <Route path="/admin/nurses" element={protectRoles(['care-owner', 'care-admin'], <AdminNurses />)} />
        <Route path="/admin/labs" element={protectRoles(['care-owner', 'care-admin'], <AdminLabs />)} />
        <Route path="/admin/audit" element={protectRoles(['care-owner', 'care-admin'], <AdminAudit />)} />

        {/* Doctor portal */}
        <Route path="/doctor" element={protectRoles(['care-doctor'], <DoctorPortal />)} />
        <Route path="/doctor/patients" element={protectRoles(['care-doctor'], <DoctorPatients />)} />
        <Route path="/doctor/patients/:id" element={protectRoles(['care-doctor'], <DoctorPatient />)} />

        {/* Lab + Nurse share assignments view */}
        <Route path="/lab" element={protectRoles(['care-lab', 'care-nurse'], <LabPortal />)} />

        {/* Reception */}
        <Route path="/reception" element={protectRoles(['care-receptionist'], <ReceptionistPortal />)} />

        {/* Legacy redirects */}
        <Route path="/aura" element={<Navigate to="/health" replace />} />
        <Route path="/vault" element={<Navigate to="/reports" replace />} />
        <Route path="/night-shift" element={<Navigate to="/book" replace />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
