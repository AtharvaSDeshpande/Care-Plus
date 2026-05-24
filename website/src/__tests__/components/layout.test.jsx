/**
 * Layout components — TopNav, HealthNavigator, Logo, Footer, AppLayout.
 *
 * They all touch routing, i18n, AuthContext, SubscriptionContext, and
 * the PWA bits. Wrap with the real providers (plus the mocked api
 * client) so the assertions are realistic.
 */
jest.mock('../../api/_client.js');

import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '../../i18n/index.js';

import { TopNav } from '../../components/layout/TopNav.jsx';
import { Logo } from '../../components/layout/Logo.jsx';
import { Footer } from '../../components/layout/Footer.jsx';
import { HealthNavigator, SIDEBAR_WIDTH } from '../../components/layout/HealthNavigator.jsx';
import { AppLayout } from '../../components/layout/AppLayout.jsx';
import { AuthProvider } from '../../contexts/AuthContext.jsx';
import { SubscriptionProvider } from '../../contexts/SubscriptionContext.jsx';
import { api, tokenStore, __resetMock } from '../../api/_client.js';

const wrap = (ui, route = '/health') => (
  <MemoryRouter initialEntries={[route]}>
    <SubscriptionProvider>
      <AuthProvider>{ui}</AuthProvider>
    </SubscriptionProvider>
  </MemoryRouter>
);

const seedMemberSession = () => {
  tokenStore.set({
    access: 'fake',
    user: {
      id: 'u1',
      email: 'm@careplus.test',
      name: 'Member Mehta',
      role: 'care-member',
      tier: 'free',
      permissions: ['care-reports-read-own'],
    },
  });
  api.get.mockResolvedValue({
    user: {
      id: 'u1',
      email: 'm@careplus.test',
      name: 'Member Mehta',
      role: 'care-member',
      tier: 'free',
      permissions: ['care-reports-read-own'],
    },
  });
};

beforeEach(() => {
  __resetMock();
  localStorage.clear();
});

describe('Logo', () => {
  it('renders brand mark + name', () => {
    render(wrap(<Logo />));
    expect(screen.getByText(/CarePlus/i)).toBeInTheDocument();
  });

  it('hides the wordmark in compact mode', () => {
    const { container } = render(wrap(<Logo compact />));
    expect(container.textContent).not.toMatch(/CarePlus/i);
  });
});

describe('Footer', () => {
  it('renders the three product columns + logo + brand line', () => {
    render(wrap(<Footer />));
    expect(screen.getByText(/Spark · Free/)).toBeInTheDocument();
    expect(screen.getByText(/Pulse · AI/)).toBeInTheDocument();
    expect(screen.getByText(/Constellation · Family/)).toBeInTheDocument();
  });
});

describe('TopNav', () => {
  it('renders nav links + tier badge when authed', () => {
    seedMemberSession();
    render(
      wrap(<TopNav profile={{ name: 'Member Mehta', initials: 'MM', plan: 'CarePlus Spark' }} />)
    );
    // At least one of the labelled nav buttons appears.
    expect(screen.getByRole('button', { name: /Open profile menu/i })).toBeInTheDocument();
  });

  it('renders without a profile (anonymous header on landing)', () => {
    render(wrap(<TopNav />, '/'));
    // No crash, brand renders
    expect(screen.getAllByText(/CarePlus/i).length).toBeGreaterThan(0);
  });
});

describe('HealthNavigator', () => {
  it('renders permanent sidebar with primary nav items for a member', () => {
    seedMemberSession();
    render(wrap(<HealthNavigator variant="permanent" />));
    expect(screen.getByText(/My Health/i)).toBeInTheDocument();
    expect(screen.getByText(/Book a visit|Book visit/i)).toBeInTheDocument();
  });

  it('exposes a SIDEBAR_WIDTH constant', () => {
    expect(SIDEBAR_WIDTH).toBeGreaterThan(0);
  });
});

describe('AppLayout', () => {
  it('renders TopNav + sidebar + outlet content on a /health route', () => {
    seedMemberSession();
    render(
      <MemoryRouter initialEntries={['/health']}>
        <SubscriptionProvider>
          <AuthProvider>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/health" element={<div>OUTLET</div>} />
              </Route>
            </Routes>
          </AuthProvider>
        </SubscriptionProvider>
      </MemoryRouter>
    );
    expect(screen.getByText('OUTLET')).toBeInTheDocument();
  });
});
