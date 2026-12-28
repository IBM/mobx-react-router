// Type definitions for mobx-react-router 6.0
// Project: https://github.com/IBM/mobx-react-router

import { Action, History, Location } from 'history';
import * as React from 'react'

declare namespace MobxReactRouter {

  type UnregisterCallback = () => void

  export interface SynchronizedHistory extends History {
    subscribe: (listener: (location: Location, action: Action) => void) => UnregisterCallback;
    unsubscribe?: UnregisterCallback;
  }

  export class RouterStore {
    history: History;
    location: Location;
  }

  export interface RouterStore extends Pick<History, 'push' | 'replace' | 'go' | 'back' | 'forward'> { }

  export function syncHistoryWithStore(history: History, store: RouterStore): SynchronizedHistory;

  export const RouterStoreContext: React.Context<RouterStore | null>;
  export const RouterStoreProvider: React.Provider<RouterStore | null>;
  export function useRouterStore(): RouterStore;
  export function useLocation(): Location;

}

export = MobxReactRouter;
