import { autorun } from 'mobx';
import { createMemoryHistory } from 'history';
import { RouterStore, syncHistoryWithStore } from '../index';

let mockHistory, store;

beforeEach(() => {
  mockHistory = {
    push: jest.fn(),
    replace: jest.fn(),
    go: jest.fn(),
    back: jest.fn(),
    forward: jest.fn()
  };
  store = new RouterStore();
  store.history = mockHistory;
});

describe('store', () => {
  it('can call history methods', () => {
    store.push('/url-1');
    store.replace('/url-2');
    store.go(-1);
    store.back();
    store.forward();

    expect(mockHistory.push.mock.calls.length).toBe(1);
    expect(mockHistory.push.mock.calls[0][0]).toBe('/url-1');

    expect(mockHistory.replace.mock.calls.length).toBe(1);
    expect(mockHistory.replace.mock.calls[0][0]).toBe('/url-2');

    expect(mockHistory.go.mock.calls.length).toBe(1);
    expect(mockHistory.go.mock.calls[0][0]).toBe(-1);

    expect(mockHistory.back.mock.calls.length).toBe(1);

    expect(mockHistory.forward.mock.calls.length).toBe(1);
  });
});

describe('params', () => {
  beforeEach(() => {
    store = new RouterStore();
    syncHistoryWithStore(createMemoryHistory(), store);
  });

  it('returns the route params for a pattern', () => {
    store.push('/users/42/posts/a%20b');
    expect(store.getParams('/users/:id/posts/:post')).toEqual({ id: '42', post: 'a b' });
    expect(store.getParams('/users/:id/*')).toEqual({ id: '42', '*': 'posts/a b' });
    expect(store.getParams('/users/:id')).toBe(null);
  });

  it('returns the search params', () => {
    store.push('/users?tag=a&tag=b&page=2');
    expect(store.searchParams.get('page')).toBe('2');
    expect(store.searchParams.getAll('tag')).toEqual(['a', 'b']);
    expect(store.searchParams.get('other')).toBe(null);
  });

  it('is reactive', () => {
    const seen = [];
    const dispose = autorun(() => {
      seen.push([store.getParams('/users/:id')?.id, store.searchParams.get('tab')]);
    });
    store.push('/users/1?tab=posts');
    store.push('/about');
    dispose();
    expect(seen).toEqual([[undefined, null], ['1', 'posts'], [undefined, null]]);
  });

  it('is empty before the store is synced', () => {
    const unsynced = new RouterStore();
    expect(unsynced.getParams('/users/:id')).toBe(null);
    expect(unsynced.searchParams.toString()).toBe('');
  });
});
