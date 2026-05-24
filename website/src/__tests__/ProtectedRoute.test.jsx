import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

jest.mock('../api/_client.js');

import { ProtectedRoute } from '../components/auth/ProtectedRoute.jsx';
import { AuthProvider } from '../contexts/AuthContext.jsx';
import { api, tokenStore, __resetMock } from '../api/_client.js';

const SignupStub = () => <div>Signup page</div>;
const HealthStub = () => <div>Health page</div>;
const AdminStub = () => <div>Admin page</div>;

const renderWith = (initial = '/health') =>
  render(
    <MemoryRouter initialEntries={[initial]}>
      <AuthProvider>
        <Routes>
          <Route path="/signup" element={<SignupStub />} />
          <Route
            path="/health"
            element={
              <ProtectedRoute>
                <HealthStub />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute role={['care-owner', 'care-admin']}>
                <AdminStub />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );

describe('ProtectedRoute', () => {
  beforeEach(() => {
    __resetMock();
    localStorage.clear();
  });

  it('redirects to /signup when unauthenticated', async () => {
    renderWith('/health');
    await waitFor(() => expect(screen.getByText('Signup page')).toBeInTheDocument());
  });

  it('renders the protected child when a user is present', async () => {
    tokenStore.set({
      access: 'fake-access',
      user: { id: 'u1', email: 'm@careplus.test', role: 'care-member', permissions: [] },
    });
    api.get.mockResolvedValue({
      user: { id: 'u1', email: 'm@careplus.test', role: 'care-member', permissions: [] },
    });
    renderWith('/health');
    await waitFor(() => expect(screen.getByText('Health page')).toBeInTheDocument());
  });

  it('redirects away when the role gate fails', async () => {
    tokenStore.set({
      access: 'fake',
      user: { id: 'u1', email: 'm@careplus.test', role: 'care-member', permissions: [] },
    });
    api.get.mockResolvedValue({
      user: { id: 'u1', email: 'm@careplus.test', role: 'care-member', permissions: [] },
    });
    renderWith('/admin/users');
    await waitFor(() =>
      expect(screen.queryByText('Admin page')).not.toBeInTheDocument()
    );
  });

  it('renders the admin page when role matches', async () => {
    tokenStore.set({
      access: 'fake',
      user: { id: 'o1', email: 'admin@careplus.com', role: 'care-owner', permissions: ['care-users-read'] },
    });
    api.get.mockResolvedValue({
      user: { id: 'o1', email: 'admin@careplus.com', role: 'care-owner', permissions: ['care-users-read'] },
    });
    renderWith('/admin/users');
    await waitFor(() => expect(screen.getByText('Admin page')).toBeInTheDocument());
  });
});
