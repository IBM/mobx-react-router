/**
 * @jest-environment jsdom
 */
import React from 'react';
import { act, render } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import { Route, Routes, useNavigate, useNavigationType, useParams } from 'react-router';
import { RouterStore, SyncedRouter, syncHistoryWithStore, useRouterStore } from '../index';

const e = React.createElement;
let store, rendered;

const User = () => {
  rendered = { params: useParams(), type: useNavigationType(), store: useRouterStore() };
  return e('p', null, 'User page');
};

const Home = () => {
  const navigate = useNavigate();
  return e('button', { onClick: () => navigate('/users/2') }, 'Home page');
};

const App = () => e(Routes, null,
  e(Route, { path: '/users/:id', element: e(User) }),
  e(Route, { path: '*', element: e(Home) })
);

beforeEach(() => {
  rendered = null;
  store = new RouterStore();
  syncHistoryWithStore(createMemoryHistory(), store);
});

describe('SyncedRouter', () => {
  it('renders the route of the store location', () => {
    const { container } = render(e(SyncedRouter, { store }, e(App)));
    expect(container.textContent).toBe('Home page');

    act(() => { store.push('/users/1'); });
    expect(container.textContent).toBe('User page');
    expect(rendered).toEqual({ params: { id: '1' }, type: 'PUSH', store });

    act(() => { store.back(); });
    expect(container.textContent).toBe('Home page');
  });

  it('updates the store when React Router navigates', () => {
    const { getByText } = render(e(SyncedRouter, { store }, e(App)));
    act(() => { getByText('Home page').click(); });
    expect(store.location.pathname).toBe('/users/2');
    expect(rendered.params).toEqual({ id: '2' });
  });

  it('supports a basename', () => {
    store.push('/app/users/3');
    const { container } = render(e(SyncedRouter, { store, basename: '/app' }, e(App)));
    expect(container.textContent).toBe('User page');
    expect(rendered.params).toEqual({ id: '3' });
  });

  it('throws when the store is not synced', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(e(SyncedRouter, { store: new RouterStore() }))).toThrow(
      'SyncedRouter needs a store that was passed to syncHistoryWithStore'
    );
    spy.mockRestore();
  });
});
