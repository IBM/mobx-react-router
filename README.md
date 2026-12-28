# mobx-react-router

[![npm version](https://badge.fury.io/js/%40ibm%2Fmobx-react-router.svg)](https://www.npmjs.com/package/@ibm/mobx-react-router)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **⚠️ Important:** The NPM location of this repository has changed. Use `@ibm/mobx-react-router` instead of the deprecated `mobx-react-router`.

Keep your MobX state in sync with react-router via a `RouterStore`.

Router location state is **observable**, so any references to it in `MobX`
components will cause the component to re-render when the location changes.

Very much inspired by (and copied from) [react-router-redux](https://github.com/reactjs/react-router-redux/tree/master).

## Features

- 🔄 Keeps MobX state in sync with react-router
- 📦 Observable router location for automatic component re-renders
- 🎯 Simple API with familiar history methods (push, replace, go, back, forward)
- 📝 Full TypeScript support included
- ⚡ Compatible with React Router v6 and v7
- 🪝 React hooks to read the location and navigate
- 🧭 Route params and query string available from the store
- 🛣️ Works with `<Router>` and with `createBrowserRouter`

## Why Use This?

If you're using MobX for state management in your React application, `mobx-react-router` provides seamless integration with react-router. Instead of managing routing state separately, you can:

- **Access routing state in MobX stores** - Use `location.pathname`, `location.search`, etc. in your business logic
- **Trigger navigation from stores** - Call `push()`, `replace()`, etc. directly from your MobX actions
- **Automatic re-renders** - Observer components update when the route changes, thanks to MobX observables
- **Centralized state** - Keep all application state, including routing, in one place

## Prerequisites

- **React** 18 or 19
- **MobX** 6.3.2 or higher, or 7
- **React Router** 6.14.2 or higher, or 7
- **history** 5

> **Note:** This branch (master) is for use with **react-router v6 and v7**. For react-router v5, check the [v5 branch](https://github.com/IBM/mobx-react-router/tree/v5).

- [Installation](#installation)
- [Usage](#usage)
- [API](#api)
  - [RouterStore](#routerstore)
  - [syncHistoryWithStore](#synchistorywithstorehistory-store)
  - [SyncedRouter](#syncedrouter)
  - [syncRouterWithStore](#syncrouterwithstorerouter-store)
  - [React hooks](#react-hooks)

## Installation

```bash
npm install --save @ibm/mobx-react-router
```

> **⚠️ Deprecation Notice:** The package `mobx-react-router` is deprecated. Use `@ibm/mobx-react-router` instead.

If you haven't installed the peer dependencies yet:

```bash
npm install --save history mobx mobx-react react react-dom react-router
```

## Quick Start

Here's a minimal example to get you started:

```js
import { createBrowserHistory } from 'history';
import { RouterStore, syncHistoryWithStore } from '@ibm/mobx-react-router';

const browserHistory = createBrowserHistory();
const routingStore = new RouterStore();
const history = syncHistoryWithStore(browserHistory, routingStore);

routingStore.push('/users');
console.log(routingStore.location.pathname); // "/users"
```

## Usage

`index.js`
```js
import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserHistory } from 'history';
import { RouterStore, SyncedRouter, syncHistoryWithStore } from '@ibm/mobx-react-router';
import App from './App';

const routingStore = new RouterStore();
syncHistoryWithStore(createBrowserHistory(), routingStore);

createRoot(document.getElementById('root')).render(
  <SyncedRouter store={routingStore}>
    <App />
  </SyncedRouter>
);
```

`App.js`
```js
import React from 'react';
import { Route, Routes } from 'react-router';
import { useLocation, useRouterStore } from '@ibm/mobx-react-router';

export default function App() {
  const { push, back } = useRouterStore();
  const location = useLocation();

  return (
    <div>
      <span>Current pathname: {location.pathname}</span>
      <button onClick={() => push('/test')}>Change url</button>
      <button onClick={() => back()}>Go Back</button>

      <Routes>
        <Route path="/test" element={<p>Test page</p>} />
        <Route path="*" element={<p>Home page</p>} />
      </Routes>
    </div>
  );
}
```

You can also see a live [example](https://stackblitz.com/edit/github-bje76z-uyn64v?file=README.md) with Vite.js.

### HashRouter

Replace `createBrowserHistory` with `createHashHistory` in the example above to use hash routes instead of HTML5 routing. Both come from the `history` package.

### createBrowserRouter

If your app uses `createBrowserRouter`, for example to load data with loaders, call [`syncRouterWithStore`](#syncrouterwithstorerouter-store)
instead of `syncHistoryWithStore`. You don't need `<SyncedRouter>` or the `history` object:

```js
import React from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { RouterStore, RouterStoreProvider, syncRouterWithStore } from '@ibm/mobx-react-router';
import App from './App';

const router = createBrowserRouter([{ path: '*', element: <App /> }]);
const routingStore = new RouterStore();
syncRouterWithStore(router, routingStore);

createRoot(document.getElementById('root')).render(
  <RouterStoreProvider value={routingStore}>
    <RouterProvider router={router} />
  </RouterStoreProvider>
);
```

With React Router 6, import `createBrowserRouter` and `RouterProvider` from `react-router-dom`.

## Troubleshooting

**The URL changes, but the page doesn't**

Use [`<SyncedRouter>`](#syncedrouter) rather than React Router's own `<Router>`. If you do render `<Router>` yourself, wrap the
component that renders it in `observer`. Otherwise it doesn't re-render when `routingStore.location` changes, and React Router
stays on the previous route.

The same applies to any component that reads `routingStore.location` directly. Components that use the
[`useLocation`](#react-hooks) hook don't need `observer`.

## API

### RouterStore

```js
const store = new RouterStore();
```

A **router store** instance has the following properties:

#### Properties

- **`location`** (*observable*) - The current [location object](https://github.com/mjackson/history#listening) from history
  - `pathname` - The path of the URL
  - `search` - The URL query string
  - `hash` - The URL hash fragment
  - `state` - Location-specific state
  - `key` - Unique identifier for this location

- **`searchParams`** (*observable*) - The parsed query string, as a [`URLSearchParams`](https://developer.mozilla.org/docs/Web/API/URLSearchParams) object. Changing it doesn't navigate: use `push` or `replace` for that
  ```js
  // At /users?page=2
  routingStore.searchParams.get('page'); // "2"
  ```

- **`history`** - Raw [history API](https://github.com/mjackson/history#properties) object for advanced usage

#### Methods

The store provides the following [history navigation methods](https://github.com/mjackson/history#navigation):

- **`push(path: string | object)`** - Navigate to a new location, adding to history stack
  ```js
  routingStore.push('/users/123');
  routingStore.push({ pathname: '/users', search: '?id=123' });
  ```

- **`replace(path: string | object)`** - Replace current location without adding to history
  ```js
  routingStore.replace('/login');
  ```

- **`go(n: number)`** - Move n steps in history (negative for backwards)
  ```js
  routingStore.go(-2); // Go back 2 pages
  ```

- **`back()`** - Go back one page (equivalent to `go(-1)`)
  ```js
  routingStore.back();
  ```

- **`forward()`** - Go forward one page (equivalent to `go(1)`)
  ```js
  routingStore.forward();
  ```

It also has a method to read the route params:

- **`getParams(pattern: string)`** (*observable*) - Matches the current pathname against a route pattern, and returns its params, or `null` if it doesn't match
  ```js
  // At /users/123
  routingStore.getParams('/users/:id'); // { id: "123" }
  routingStore.getParams('/posts/:id'); // null
  ```

  The pattern has to match the full pathname: add `/*` at the end to match the start only. If you use a `basename`, include it in the pattern.

### syncHistoryWithStore(history, store)

Synchronizes a history instance with a RouterStore.

#### Parameters

- **`history`** - A history object (from `createBrowserHistory`, `createHashHistory`, etc.)
- **`store`** - An instance of `RouterStore`

#### Returns

An *enhanced* history object with the following **additional methods**:

- **`subscribe(listener: Function): UnsubscribeFunction`**
  Subscribes to any changes in the store's `location` observable.
  **Returns:** An unsubscribe function which destroys the listener
  
  ```js
  const unsubscribeFromStore = history.subscribe((location, action) => {
    console.log(`Navigated to ${location.pathname}`);
  });

  history.push('/test1');  // Logs: "Navigated to /test1"
  unsubscribeFromStore();  // Stop listening
  history.push('/test2');  // No log
  ```

- **`unsubscribe(): void`**
  Un-syncs the store from the history. The store will **no longer update** when the history changes.
  
  ```js
  history.unsubscribe();
  // Store no longer updates when history changes
  ```

### SyncedRouter

Renders React Router's `<Router>` and keeps it in sync with the store. It also provides the store to the [hooks](#react-hooks).

```js
<SyncedRouter store={routingStore}>
  <App />
</SyncedRouter>
```

- **`store`** - A `RouterStore` that was passed to `syncHistoryWithStore`
- **`basename`** (*optional*) - The base URL of the app, as in React Router

### syncRouterWithStore(router, store)

Synchronizes a router made by `createBrowserRouter`, `createHashRouter` or `createMemoryRouter` with a RouterStore.

#### Parameters

- **`router`** - The router that you pass to `<RouterProvider>`
- **`store`** - An instance of `RouterStore`

#### Returns

A function that un-syncs the store from the router.

The store then works as with `syncHistoryWithStore`, with these differences:

- `location` changes once the loaders of the new route have finished, at the same time as the page. After `push`, don't expect
  `location` to be up to date on the next line: use a MobX `reaction` or `when`.
- `store.history` has no `listen` and `block` methods. Use a MobX `reaction` on `store.location`, and the `useBlocker` hook of
  React Router.
- If the router has a `basename`, `location.pathname` includes it. You can call `push` and `replace` with or without it.

> **Note:** React Router has no public API to follow a router outside of components, so this function relies on methods that
> React Router marks as private. They are tested with React Router 6.14.2, 6, 7.0.1 and 7.

### React hooks

The hooks work inside `<SyncedRouter>`. If you don't use it, add a `RouterStoreProvider` above them in the component tree:

```js
<RouterStoreProvider value={routingStore}>
  <App />
</RouterStoreProvider>
```

- **`useRouterStore()`** - Returns the `RouterStore` from the provider. Throws an error if there is no provider.
- **`useLocation()`** - Returns the current location, and re-renders the component when it changes. The component doesn't need to be an `observer`.

  React Router also exports a `useLocation` hook, so check which one you import.

Class components can read the store with `static contextType = RouterStoreContext`.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

### Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run tests in watch mode
npm run test-watch

# Lint code
npm run lint
```
