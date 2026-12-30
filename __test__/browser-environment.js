// The routers of React Router need these globals, which jsdom doesn't provide or implements in a
// way that Node's Request rejects
const { TestEnvironment } = require('jest-environment-jsdom');

module.exports = class extends TestEnvironment {
  async setup () {
    await super.setup();
    Object.assign(this.global, { AbortController, AbortSignal, Request });
  }
};
