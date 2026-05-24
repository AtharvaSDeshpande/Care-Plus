/**
 * Page smoke tests.
 *
 * Each page is mounted under MemoryRouter + AuthProvider +
 * SubscriptionProvider with a manually-mocked API client. The client's
 * `api.get/post/...` return promises that never resolve, so every page
 * stays in its loading/skeleton state — that's enough to:
 *   1. Mount every JSX file (so it shows up in coverage)
 *   2. Render the static page header that lives outside the `loading`
 *      branch (every page draws a `SectionHeader` synchronously)
 *
 * For pages with conditional auth gates (e.g. role-aware redirects),
 * we seed an appropriate user via the mocked tokenStore.
 */
jest.mock('../../api/_client.js');

import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route, Outlet } from 'react-router-dom';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV3';
import '../../i18n/index.js';

import { AuthProvider } from '../../contexts/AuthContext.jsx';
import { SubscriptionProvider } from '../../contexts/SubscriptionContext.jsx';
import { api, tokenStore, __resetMock } from '../../api/_client.js';

import Landing from '../../pages/Landing.jsx';
import Login from '../../pages/Login.jsx';
import Signup from '../../pages/Signup.jsx';
import Pricing from '../../pages/Pricing.jsx';
import AuraDashboard from '../../pages/AuraDashboard.jsx';
import HealthVault from '../../pages/HealthVault.jsx';
import BookVisit from '../../pages/BookVisit.jsx';
import HealthInsights from '../../pages/HealthInsights.jsx';
import TalkToDoctor from '../../pages/TalkToDoctor.jsx';
import Emergency from '../../pages/Emergency.jsx';
import DailySpark from '../../pages/DailySpark.jsx';
import Journal from '../../pages/Journal.jsx';
import JournalPost from '../../pages/JournalPost.jsx';
import Forge from '../../pages/Forge.jsx';
import Plate from '../../pages/Plate.jsx';
import FamilyHub from '../../pages/FamilyHub.jsx';
import Settings from '../../pages/Settings.jsx';
import AdminUsers from '../../pages/AdminUsers.jsx';
import AdminDoctors from '../../pages/AdminDoctors.jsx';
import AdminLabs from '../../pages/AdminLabs.jsx';
import AdminNurses from '../../pages/AdminNurses.jsx';
import AdminAudit from '../../pages/AdminAudit.jsx';
import DoctorPortal from '../../pages/DoctorPortal.jsx';
import DoctorPatients from '../../pages/DoctorPatients.jsx';
import DoctorPatient from '../../pages/DoctorPatient.jsx';
import LabPortal from '../../pages/LabPortal.jsx';
import ReceptionistPortal from '../../pages/ReceptionistPortal.jsx';

const NEVER = () => new Promise(() => {});

const seedUser = (overrides = {}) => {
  const user = {
    id: 'u1',
    email: 'm@careplus.test',
    name: 'Member Mehta',
    role: 'care-member',
    tier: 'free',
    city: 'Bengaluru',
    permissions: [],
    ...overrides,
  };
  tokenStore.set({ access: 'fake', user });
  api.get.mockImplementation((url) => {
    if (url === '/api/auth/me') return Promise.resolve({ user });
    return NEVER();
  });
};

// A pages-under-test layout that supplies the outlet context (mirrors
// AppLayout's contract) so pages that call `useOutletContext()` work.
const OutletLayout = ({ profile = { name: 'Member Mehta', city: 'Bengaluru' } }) => (
  <Outlet context={{ profile }} />
);

const wrap = (ui, route = '/health') => (
  <MemoryRouter initialEntries={[route]}>
   <LocalizationProvider dateAdapter={AdapterDateFns}>
    <SubscriptionProvider>
      <AuthProvider>
        <Routes>
          <Route element={<OutletLayout />}>
            <Route path="*" element={ui} />
          </Route>
        </Routes>
      </AuthProvider>
    </SubscriptionProvider>
   </LocalizationProvider>
  </MemoryRouter>
);

const wrapWithRoute = (ui, path, route) => (
  <MemoryRouter initialEntries={[route]}>
   <LocalizationProvider dateAdapter={AdapterDateFns}>
    <SubscriptionProvider>
      <AuthProvider>
        <Routes>
          <Route element={<OutletLayout />}>
            <Route path={path} element={ui} />
          </Route>
        </Routes>
      </AuthProvider>
    </SubscriptionProvider>
   </LocalizationProvider>
  </MemoryRouter>
);

beforeEach(() => {
  __resetMock();
  localStorage.clear();
  // Default: every fetch never resolves so the page stays in loading state.
  api.get.mockImplementation(NEVER);
  api.post.mockImplementation(NEVER);
  api.patch.mockImplementation(NEVER);
  api.del.mockImplementation(NEVER);
});

describe('Public pages', () => {
  it('Landing mounts', () => {
    render(wrap(<Landing />, '/'));
    // Landing is just an assembly of components; the hero or FAQ should appear
    expect(screen.getAllByText(/CarePlus/i).length).toBeGreaterThan(0);
  });

  it('Login mounts', () => {
    render(wrap(<Login />, '/login'));
    expect(screen.getByText(/Log in to CarePlus/i)).toBeInTheDocument();
  });

  it('Signup mounts', () => {
    render(wrap(<Signup />, '/signup'));
    expect(screen.getByText(/Create your CarePlus account/i)).toBeInTheDocument();
  });

  it('Pricing mounts', () => {
    render(wrap(<Pricing />, '/pricing'));
    // SectionHeader title comes from i18n; just check the page rendered
    expect(screen.getAllByText(/Spark|Pulse|Constellation|Plan/i).length).toBeGreaterThan(0);
  });
});

describe('Member dashboard pages', () => {
  beforeEach(() => seedUser());

  it('AuraDashboard renders its header', () => {
    render(wrap(<AuraDashboard />, '/health'));
    expect(screen.getByText(/Hi/)).toBeInTheDocument();
  });

  it('HealthVault renders its header', () => {
    render(wrap(<HealthVault />, '/reports'));
    expect(screen.getByText(/All your reports, in one place/i)).toBeInTheDocument();
  });

  it('BookVisit renders its header', () => {
    render(wrap(<BookVisit />, '/book'));
    expect(screen.getByText(/Three ways to meet a doctor/i)).toBeInTheDocument();
  });

  it('HealthInsights renders its header', () => {
    render(wrap(<HealthInsights />, '/insights'));
    expect(screen.getByText(/What.?s working for you this week/i)).toBeInTheDocument();
  });

  it('TalkToDoctor renders its header', () => {
    render(wrap(<TalkToDoctor />, '/talk-to-doctor'));
    expect(screen.getByText(/A verified doctor, in under 5 minutes/i)).toBeInTheDocument();
  });

  it('Emergency renders its header', () => {
    render(wrap(<Emergency />, '/emergency'));
    expect(screen.getByText(/Help is one tap away/i)).toBeInTheDocument();
  });

  it('DailySpark renders its header', () => {
    render(wrap(<DailySpark />, '/spark'));
    expect(screen.getByText(/60-second health quiz/i)).toBeInTheDocument();
  });

  it('Journal renders its header', () => {
    render(wrap(<Journal />, '/journal'));
    expect(screen.getByText(/Health, by CarePlus doctors/i)).toBeInTheDocument();
  });

  it('JournalPost renders the back link and loading skeleton', () => {
    render(
      wrapWithRoute(<JournalPost />, '/journal/:slug', '/journal/test-post')
    );
    // The back link is always rendered
    expect(screen.getByText(/Back to Journal|Back/i)).toBeInTheDocument();
  });

  it('Forge renders its header (loading branch)', () => {
    render(wrap(<Forge />, '/forge'));
    expect(screen.getByText(/Your AI fitness coach/i)).toBeInTheDocument();
  });

  it('Plate renders its header (loading branch)', () => {
    render(wrap(<Plate />, '/plate'));
    expect(screen.getByText(/The Indian plate, tracked by AI/i)).toBeInTheDocument();
  });

  it('FamilyHub renders its header (loading branch)', () => {
    render(wrap(<FamilyHub />, '/family'));
    expect(screen.getByText(/One health story for the whole family/i)).toBeInTheDocument();
  });

  it('Settings renders its header (loading branch)', () => {
    render(wrap(<Settings />, '/settings'));
    expect(screen.getByText(/Your account & privacy/i)).toBeInTheDocument();
  });
});

describe('Admin pages', () => {
  beforeEach(() =>
    seedUser({
      role: 'care-owner',
      email: 'admin@careplus.com',
      tier: 'none',
      permissions: ['care-users-read', 'care-users-write', 'care-audit-read'],
    })
  );

  it('AdminUsers', () => {
    render(wrap(<AdminUsers />, '/admin/users'));
    expect(screen.getByText(/Users & roles/i)).toBeInTheDocument();
  });
  it('AdminDoctors', () => {
    render(wrap(<AdminDoctors />, '/admin/doctors'));
    expect(screen.getByText(/Doctors directory/i)).toBeInTheDocument();
  });
  it('AdminLabs', () => {
    render(wrap(<AdminLabs />, '/admin/labs'));
    expect(screen.getByText(/Labs directory/i)).toBeInTheDocument();
  });
  it('AdminNurses', () => {
    render(wrap(<AdminNurses />, '/admin/nurses'));
    expect(screen.getByText(/Nurses directory/i)).toBeInTheDocument();
  });
  it('AdminAudit', () => {
    render(wrap(<AdminAudit />, '/admin/audit'));
    expect(screen.getByText(/Audit log/i)).toBeInTheDocument();
  });
});

describe('Provider portal pages', () => {
  it('DoctorPortal', () => {
    seedUser({ role: 'care-doctor', email: 'dr@careplus.com', tier: 'none' });
    render(wrap(<DoctorPortal />, '/doctor'));
    expect(screen.getByText(/Today.?s schedule/i)).toBeInTheDocument();
  });
  it('DoctorPatients', () => {
    seedUser({ role: 'care-doctor', email: 'dr@careplus.com', tier: 'none' });
    render(wrap(<DoctorPatients />, '/doctor/patients'));
    expect(screen.getByText(/My patients/i)).toBeInTheDocument();
  });
  it('DoctorPatient', () => {
    seedUser({ role: 'care-doctor', email: 'dr@careplus.com', tier: 'none' });
    render(
      wrapWithRoute(<DoctorPatient />, '/doctor/patients/:id', '/doctor/patients/abc123')
    );
    expect(screen.getByText(/Back to patients/i)).toBeInTheDocument();
  });
  it('LabPortal', () => {
    seedUser({ role: 'care-lab', email: 'lab@careplus.com', tier: 'none' });
    render(wrap(<LabPortal />, '/lab'));
    expect(screen.getByText(/Today.?s pipeline/i)).toBeInTheDocument();
  });
  it('ReceptionistPortal', () => {
    seedUser({ role: 'care-receptionist', email: 'r@careplus.com', tier: 'none' });
    render(wrap(<ReceptionistPortal />, '/reception'));
    expect(screen.getByText(/Today.?s appointments/i)).toBeInTheDocument();
  });
});
