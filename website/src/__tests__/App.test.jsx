/**
 * Top-level App router shell.
 *
 * Exercises the Route table from `App.jsx`:
 *  - `/` resolves through Root: anon → /signup, member → Landing, staff → role home
 *  - Public auth routes do not get bounced
 *  - Protected routes redirect when unauthenticated
 *  - Legacy aliases /aura, /vault, /night-shift redirect to canonical paths
 *  - Unknown paths 404-redirect to /
 */
jest.mock('../api/_client.js');

import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV3';
import '../i18n/index.js';

import App from '../App.jsx';
import { AuthProvider } from '../contexts/AuthContext.jsx';
import { SubscriptionProvider } from '../contexts/SubscriptionContext.jsx';
import { api, tokenStore, __resetMock } from '../api/_client.js';

const NEVER = () => new Promise(() => {});

const wrap = (route) => (
  <MemoryRouter initialEntries={[route]}>
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <SubscriptionProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </SubscriptionProvider>
    </LocalizationProvider>
  </MemoryRouter>
);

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

beforeEach(() => {
  __resetMock();
  localStorage.clear();
  // Default — no auth, fetches stay pending.
  api.get.mockImplementation(NEVER);
  api.post.mockImplementation(NEVER);
  api.patch.mockImplementation(NEVER);
  api.del.mockImplementation(NEVER);
});

describe('App router', () => {
  it('anonymous visitor at "/" lands on Signup', async () => {
    render(wrap('/'));
    await waitFor(() =>
      expect(screen.getByText(/Create your CarePlus account/i)).toBeInTheDocument()
    );
  });

  it('anonymous visitor at a protected route lands on Signup', async () => {
    render(wrap('/health'));
    await waitFor(() =>
      expect(screen.getByText(/Create your CarePlus account/i)).toBeInTheDocument()
    );
  });

  it('/login renders without auto-redirect', () => {
    render(wrap('/login'));
    expect(screen.getByText(/Log in to CarePlus/i)).toBeInTheDocument();
  });

  it('member at "/" sees the marketing Landing', async () => {
    seedUser();
    render(wrap('/'));
    await waitFor(() =>
      expect(screen.getAllByText(/CarePlus/i).length).toBeGreaterThan(0)
    );
  });

  it('owner at "/" is sent to /admin/users', async () => {
    seedUser({ role: 'care-owner', email: 'admin@careplus.com', tier: 'none' });
    render(wrap('/'));
    // "Users & roles" appears both in the sidebar nav and the page header,
    // so we tolerate >=1 hit.
    await waitFor(() =>
      expect(screen.getAllByText(/Users & roles/i).length).toBeGreaterThan(0)
    );
  });

  it('doctor at "/" is sent to /doctor', async () => {
    seedUser({ role: 'care-doctor', email: 'dr@careplus.com', tier: 'none' });
    render(wrap('/'));
    await waitFor(() =>
      expect(screen.getAllByText(/Today.*schedule/i).length).toBeGreaterThan(0)
    );
  });

  it('legacy /aura redirects to /health', async () => {
    seedUser();
    render(wrap('/aura'));
    await waitFor(() => expect(screen.getByText(/Hi/)).toBeInTheDocument());
  });

  it('legacy /vault redirects to /reports', async () => {
    seedUser();
    render(wrap('/vault'));
    await waitFor(() =>
      expect(screen.getByText(/All your reports, in one place/i)).toBeInTheDocument()
    );
  });

  it('unknown route 404-redirects to "/"', async () => {
    seedUser();
    render(wrap('/does-not-exist'));
    // Resolves to Landing (member at /)
    await waitFor(() =>
      expect(screen.getAllByText(/CarePlus/i).length).toBeGreaterThan(0)
    );
  });

  it('member visiting /admin/users is bounced to /health', async () => {
    seedUser();
    render(wrap('/admin/users'));
    await waitFor(() => expect(screen.getByText(/Hi/)).toBeInTheDocument());
  });
});
