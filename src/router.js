import { createElement } from 'react';
import { Router } from 'react-router';
import { RouterStoreProvider, useLocation } from './hooks';

const StoreRouter = ({ store, basename, children }) => createElement(Router, {
  basename,
  location: useLocation(),
  navigationType: store.history.action,
  navigator: store.history
}, children);

export const SyncedRouter = ({ store, basename, children }) => {
  if (!store.history) throw new Error('SyncedRouter needs a store that was passed to syncHistoryWithStore');

  return createElement(RouterStoreProvider, { value: store },
    createElement(StoreRouter, { store, basename }, children)
  );
};
