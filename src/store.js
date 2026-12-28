import { makeAutoObservable } from 'mobx';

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
