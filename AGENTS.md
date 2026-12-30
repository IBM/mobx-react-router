# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## Testing

- Jest uses `jest-jasmine2` test runner (not default circus) - specified in package.json
- Tests must be in `__test__/` directory (configured in jest.roots)
- Custom jasmine matcher `toEqualLocation` defined in sync.spec.js for location comparisons

## Code Style

- ESLint uses the `neostandard` config with semicolons required
- Space before function parens: `function ()` not `function()`

## Build

- Webpack builds UMD and ES module bundles with `mobx`, `react` and `react-router` as external dependencies
- Entry point is `index.js` (not src/index.js)
- `npm run build` creates both the normal and the minified (`MINIFY=true`) builds
- Library exports as `MobxReactRouter` global

## MobX Integration

- RouterStore uses `makeAutoObservable` with `autoBind: true` option
- Store location updates via private `_updateLocation` method (not direct assignment)
- `syncHistoryWithStore` adds `subscribe`/`unsubscribe` methods to history object (non-standard history API extension)
- `syncRouterWithStore` relies on private methods of React Router's data routers (`subscribe`, `navigate`, `createHref`, `basename`): CI runs the tests with several versions of React Router
