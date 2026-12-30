// Checks the built package through its package.json exports, with both import and require.
// Run it with `npm run test:dist` after `npm run build`
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createMemoryHistory } from 'history';
import { createMemoryRouter } from 'react-router';
import * as esm from '@ibm/mobx-react-router';

const cjs = createRequire(import.meta.url)('@ibm/mobx-react-router');

for (const { RouterStore, SyncedRouter, syncHistoryWithStore, syncRouterWithStore, useLocation } of [esm, cjs]) {
  const store = new RouterStore();
  syncHistoryWithStore(createMemoryHistory(), store);
  store.push('/url-1');

  assert.equal(store.location.pathname, '/url-1');
  assert.deepEqual({ ...store.getParams('/:page') }, { page: 'url-1' });
  assert.equal(typeof useLocation, 'function');
  assert.equal(typeof SyncedRouter, 'function');

  const router = createMemoryRouter([{ path: '*' }]);
  const routerStore = new RouterStore();
  syncRouterWithStore(router, routerStore);
  await router.navigate('/url-2');
  assert.equal(routerStore.location.pathname, '/url-2');
}
assert.notEqual(esm.RouterStore, cjs.RouterStore, 'import should load the ES module build');

console.log('dist: import and require work');
