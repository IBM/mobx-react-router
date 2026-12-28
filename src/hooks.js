import { createContext, useContext, useCallback, useSyncExternalStore } from 'react';
import { reaction } from 'mobx';

export const RouterStoreContext = createContext(null);

export const RouterStoreProvider = RouterStoreContext.Provider;

export const useRouterStore = () => {
  const store = useContext(RouterStoreContext);
  if (!store) throw new Error('useRouterStore must be used within RouterStoreContext.Provider');
  return store;
};

export const useLocation = () => {
  const store = useRouterStore();
  const subscribe = useCallback(
    (onChange) => reaction(() => store.location, onChange),
    [store]
  );
  const getLocation = () => store.location;

  return useSyncExternalStore(subscribe, getLocation, getLocation);
};
