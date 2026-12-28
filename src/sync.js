import { observe } from 'mobx';
import { parsePath } from 'react-router';

export const syncHistoryWithStore = (history, store) => {
  // Initialise store
  store.history = history;

  // Handle update from history object
  const handleLocationChange = (history) => {
    store._updateLocation(history.location);
  };

  const unsubscribeFromHistory = history.listen(handleLocationChange);
  handleLocationChange(history);

  const subscribe = (listener) => {
    const onStoreChange = () => {
      listener(store.location, history.action);
    };

    // Listen for changes to location state in store
    const unsubscribeFromStore = observe(store, 'location', onStoreChange);

    listener(store.location, history.action);

    return unsubscribeFromStore;
  };

  history.subscribe = subscribe;
  history.unsubscribe = unsubscribeFromHistory;

  return history;
};

// The paths of the store include the basename, but router.navigate adds it
const removeBasename = (to, basename) => {
  const path = typeof to === 'string' ? parsePath(to) : to;
  const base = basename.replace(/\/$/, '').toLowerCase();
  const pathname = path.pathname || '';
  const isInBase = `${pathname.toLowerCase()}/`.startsWith(`${base}/`);

  return base && isInBase ? { ...path, pathname: pathname.slice(base.length) || '/' } : path;
};

// React Router marks subscribe, navigate, createHref and basename as private, but it has no
// public equivalent outside of components. CI tests them with several versions of React Router
export const syncRouterWithStore = (router, store) => {
  const navigate = (to, options) => {
    router.navigate(removeBasename(to, router.basename), options);
  };
  const go = (delta) => { router.navigate(delta); };

  store.history = {
    get action () { return router.state.historyAction; },
    get location () { return router.state.location; },
    createHref: (to) => router.createHref(to),
    push: (to, state) => navigate(to, { state }),
    replace: (to, state) => navigate(to, { state, replace: true }),
    go,
    back: () => go(-1),
    forward: () => go(1)
  };

  const handleStateChange = ({ location }) => {
    store._updateLocation(location);
  };

  const unsubscribe = router.subscribe(handleStateChange);
  handleStateChange(router.state);

  return unsubscribe;
};
