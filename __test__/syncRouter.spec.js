/**
 * @jest-environment ./__test__/browser-environment.js
 */
import React from 'react';
import { act, render, waitFor } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import { reaction } from 'mobx';
import { RouterProvider, createMemoryRouter, useLoaderData, useNavigate } from 'react-router';
import { RouterStore, RouterStoreProvider, syncHistoryWithStore, syncRouterWithStore, useLocation } from '../index';

const e = React.createElement;

const setup = (routes = [{ path: '*' }], options) => {
  const router = createMemoryRouter(routes, options);
  const store = new RouterStore();
  const unsubscribe = syncRouterWithStore(router, store);
  return { router, store, unsubscribe };
};
const waitForPath = (store, pathname) => waitFor(() => expect(store.location.pathname).toBe(pathname));

describe('syncRouterWithStore', () => {
  it('initialises the store', () => {
    const { router, store } = setup(undefined, { initialEntries: ['/users/1?page=2'] });
    expect(store.location).toBe(router.state.location);
    expect(store.history.location).toBe(router.state.location);
    expect(store.history.action).toBe('POP');
    expect(store.searchParams.get('page')).toBe('2');
  });

  it('updates the store when the router navigates', async () => {
    const { router, store } = setup();
    const paths = [];
    reaction(() => store.location.pathname, (pathname) => paths.push(pathname));

    await router.navigate('/users/1');
    await router.navigate('/users/2');
    expect(paths).toEqual(['/users/1', '/users/2']);
    expect({ ...store.getParams('/users/:id') }).toEqual({ id: '2' });
  });

  it('navigates from the store', async () => {
    const { router, store } = setup();

    store.push('/a', { from: 'home' });
    await waitForPath(store, '/a');
    expect(store.location.state).toEqual({ from: 'home' });
    expect(store.history.action).toBe('PUSH');

    store.push('/b');
    await waitForPath(store, '/b');
    store.replace('/c', { from: 'b' });
    await waitForPath(store, '/c');
    expect(store.location.state).toEqual({ from: 'b' });
    expect(store.history.action).toBe('REPLACE');

    store.back();
    await waitForPath(store, '/a');
    store.forward();
    await waitForPath(store, '/c');
    store.go(-2);
    await waitForPath(store, '/');
    expect(router.state.location.pathname).toBe('/');
  });

  it('updates the location once the loader has finished', async () => {
    let finishLoading;
    const loader = () => new Promise((resolve) => { finishLoading = resolve; });
    const { router, store } = setup([{ path: '/' }, { id: 'slow', path: '/slow', loader }]);

    store.push('/slow');
    await waitFor(() => expect(finishLoading).toBeDefined());
    expect(router.state.navigation.location.pathname).toBe('/slow');
    expect(store.location.pathname).toBe('/');

    finishLoading('data');
    await waitForPath(store, '/slow');
    expect(router.state.loaderData).toEqual({ slow: 'data' });
  });

  it('only notifies the observers of the location when it changes', async () => {
    const { router, store } = setup([{ path: '*', loader: () => null }]);
    const listener = jest.fn();
    reaction(() => store.location, listener);

    await router.navigate('/a');
    expect(listener).toHaveBeenCalledTimes(1);
    await router.revalidate();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('stops updating the store after unsubscribe', async () => {
    const { router, store, unsubscribe } = setup();
    unsubscribe();
    await router.navigate('/a');
    expect(store.location.pathname).toBe('/');
  });

  // Both ways of syncing should resolve paths in the same way
  [
    '/b', '/b?q=1#top', '?q=1', '#top', { search: '?q=1' }, { pathname: '/b', hash: '#top' }, '/a%20b'
  ].forEach((to) => {
    it(`resolves ${JSON.stringify(to)} in the same way as syncHistoryWithStore`, async () => {
      const initialEntries = ['/a?old=1#old'];
      const { store } = setup([{ path: '/a' }, { path: '*' }], { initialEntries });
      const historyStore = new RouterStore();
      syncHistoryWithStore(createMemoryHistory({ initialEntries }), historyStore);
      const { key } = store.location;

      store.push(to);
      historyStore.push(to);
      await waitFor(() => expect(store.location.key).not.toBe(key));

      const { pathname, search, hash, state } = historyStore.location;
      expect(store.location).toMatchObject({ pathname, search, hash, state: state ?? null });
      expect(store.history.createHref(to)).toBe(historyStore.history.createHref(to));
    });
  });

  ['/app', '/app/'].forEach((basename) => {
    describe(`with the basename ${basename}`, () => {
      [
        ['/app/users/1?q=1', '/app/users/1'],
        ['/APP/users/1', '/app/users/1'],
        ['/users/1', '/app/users/1'],
        ['/application', '/app/application'],
        ['/app?q=1', '/app']
      ].forEach(([to, expected]) => {
        it(`goes from ${to} to ${expected}`, async () => {
          const { store } = setup(undefined, { basename, initialEntries: ['/app/start'] });
          store.push(to);
          await waitFor(() => expect(store.location.pathname).not.toBe('/app/start'));
          expect(store.location.pathname.replace(/(.)\/$/, '$1')).toBe(expected);
        });
      });

      it('can push its own location', async () => {
        const { store } = setup(undefined, { basename, initialEntries: ['/app/start?q=1'] });
        const { key } = store.location;
        store.push(store.location);
        await waitFor(() => expect(store.location.key).not.toBe(key));
        expect(store.location).toMatchObject({ pathname: '/app/start', search: '?q=1' });
      });
    });
  });

  it('works with RouterProvider and the hooks', async () => {
    const Home = () => {
      const navigate = useNavigate();
      return e('button', { onClick: () => navigate('/users/2') }, `Home ${useLocation().pathname}`);
    };
    const User = () => e('p', null, `${useLoaderData()} ${useLocation().pathname}`);
    const { router, store } = setup([
      { path: '/', element: e(Home) },
      { path: '/users/:id', element: e(User), loader: ({ params }) => `User ${params.id}` }
    ]);
    const { container, findByText } = render(
      e(RouterStoreProvider, { value: store }, e(RouterProvider, { router }))
    );
    expect(container.textContent).toBe('Home /');

    act(() => { store.push('/users/1'); });
    await findByText('User 1 /users/1');

    act(() => { store.back(); });
    const button = await findByText('Home /');
    act(() => { button.click(); });
    await findByText('User 2 /users/2');
    expect(store.location.pathname).toBe('/users/2');
  });
});
