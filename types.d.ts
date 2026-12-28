// Type definitions for mobx-react-router 7.0
// Project: https://github.com/IBM/mobx-react-router

import { Action, History, Location } from 'history';
import * as React from 'react'
import { ParamParseKey, Params } from 'react-router';

declare namespace MobxReactRouter {

  type UnregisterCallback = () => void

  export interface SynchronizedHistory extends History {
    subscribe: (listener: (location: Location, action: Action) => void) => UnregisterCallback;
    unsubscribe?: UnregisterCallback;
  }

  export class RouterStore {
    history: History;
    location: Location;
    readonly searchParams: URLSearchParams;
    getParams<Path extends string>(pattern: Path): Params<ParamParseKey<Path>> | null;
  }

  export interface RouterStore extends Pick<History, 'push' | 'replace' | 'go' | 'back' | 'forward'> { }

  export function syncHistoryWithStore(history: History, store: RouterStore): SynchronizedHistory;

  export const RouterStoreContext: React.Context<RouterStore | null>;
  export const RouterStoreProvider: React.Provider<RouterStore | null>;
  export function useRouterStore(): RouterStore;
  export function useLocation(): Location;

  export interface SyncedRouterProps {
    store: RouterStore;
    basename?: string;
    children?: React.ReactNode;
  }

  export function SyncedRouter(props: SyncedRouterProps): React.ReactElement;

}

export = MobxReactRouter;
