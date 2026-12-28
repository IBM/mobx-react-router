import { makeAutoObservable } from 'mobx';
import { matchRoutes } from 'react-router';

export class RouterStore {
  location = null;

  history = null;

  constructor () {
    // deep: false keeps location and history as they are: by default, MobX would
    // replace them with observable copies
    makeAutoObservable(this, undefined, { autoBind: true, deep: false });
  }

  _updateLocation (newState) {
    this.location = newState;
  }

  get searchParams () {
    return new URLSearchParams(this.location?.search);
  }

  getParams (pattern) {
    // matchRoutes decodes the params in the same way as <Routes>, unlike matchPath
    const matches = this.location && matchRoutes([{ path: pattern }], this.location);
    return matches ? matches[0].params : null;
  }

  /*
   * History methods
   */
  push (location, state) {
    this.history.push(location, state);
  }

  replace (location, state) {
    this.history.replace(location, state);
  }

  go (iState) {
    this.history.go(iState);
  }

  back () {
    this.history.back();
  }

  forward () {
    this.history.forward();
  }
}
