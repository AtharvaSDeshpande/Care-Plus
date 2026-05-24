import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Activate the manual mock at src/api/__mocks__/_client.js — every higher-
// level api/* helper (auth.js, users.js, …) imports from _client.js, so
// stubbing the transport once covers them all.
jest.mock('../api/_client.js');

import { AuthProvider, useAuth } from '../contexts/AuthContext.jsx';
import { api, tokenStore, __resetMock } from '../api/_client.js';

const Probe = () => {
  const auth = useAuth();
  return (
    <div>
      <div data-testid="loading">{String(auth.loading)}</div>
      <div data-testid="user">{auth.user ? auth.user.email : 'anon'}</div>
      <div data-testid="role">{auth.user?.role || ''}</div>
      <div data-testid="has-perm">{String(auth.hasPermission('care-users-read'))}</div>
      <button
        onClick={() => auth.signup({ name: 'New', email: 'new@careplus.test', password: 'Sup3rStr0ng!' })}
      >
        signup
      </button>
      <button onClick={() => auth.login('admin@careplus.com', 'adim@123')}>login</button>
      <button onClick={() => auth.logout()}>logout</button>
    </div>
  );
};

const memberResp = {
  user: { id: 'u1', email: 'new@careplus.test', role: 'care-member', permissions: ['care-reports-read-own'] },
  accessToken: 'a1',
  refreshToken: 'r1',
};
const ownerResp = {
  user: { id: 'o1', email: 'admin@careplus.com', role: 'care-owner', permissions: ['care-users-read', 'care-roles-read'] },
  accessToken: 'oa',
  refreshToken: 'or',
};

describe('AuthContext', () => {
  beforeEach(() => {
    __resetMock();
    localStorage.clear();
  });

  it('starts in loading=true then resolves to anon when no token', async () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'));
    expect(screen.getByTestId('user').textContent).toBe('anon');
  });

  it('signup populates the user + permissions', async () => {
    api.post.mockImplementation((path) => {
      if (path === '/api/auth/signup') return Promise.resolve(memberResp);
      return Promise.resolve({});
    });
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'));
    await act(async () => {
      await userEvent.click(screen.getByText('signup'));
    });
    expect(screen.getByTestId('user').textContent).toBe('new@careplus.test');
    expect(screen.getByTestId('role').textContent).toBe('care-member');
    expect(screen.getByTestId('has-perm').textContent).toBe('false');
  });

  it('login as owner exposes admin permissions', async () => {
    api.post.mockImplementation((path) => {
      if (path === '/api/auth/login') return Promise.resolve(ownerResp);
      return Promise.resolve({});
    });
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'));
    await act(async () => {
      await userEvent.click(screen.getByText('login'));
    });
    expect(screen.getByTestId('role').textContent).toBe('care-owner');
    expect(screen.getByTestId('has-perm').textContent).toBe('true');
  });

  it('logout clears the user', async () => {
    api.post.mockImplementation((path) => {
      if (path === '/api/auth/login') return Promise.resolve(memberResp);
      if (path === '/api/auth/logout') return Promise.resolve();
      return Promise.resolve({});
    });
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'));
    await act(async () => {
      await userEvent.click(screen.getByText('login'));
    });
    expect(screen.getByTestId('user').textContent).toBe('new@careplus.test');
    await act(async () => {
      await userEvent.click(screen.getByText('logout'));
    });
    expect(screen.getByTestId('user').textContent).toBe('anon');
  });

  it('boots from localStorage when an access token exists', async () => {
    tokenStore.set({
      access: 'cached',
      refresh: 'cached-refresh',
      user: { id: 'cached', email: 'cached@careplus.test', role: 'care-member', permissions: [] },
    });
    api.get.mockImplementation((path) => {
      if (path === '/api/auth/me')
        return Promise.resolve({
          user: { id: 'cached', email: 'cached@careplus.test', role: 'care-member', permissions: [] },
        });
      return Promise.resolve({});
    });
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'));
    expect(screen.getByTestId('user').textContent).toBe('cached@careplus.test');
  });
});
