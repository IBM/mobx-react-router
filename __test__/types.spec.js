import path from 'path';
import { spawnSync } from 'child_process';

const tsc = path.join(path.dirname(require.resolve('typescript/package.json')), 'bin/tsc');

describe('types', () => {
  it('can diagnose types without errors', () => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [
      tsc,
      '--ignoreConfig',
      '--noEmit',
      '--jsx', 'react',
      '--target', 'esnext',
      '--module', 'esnext',
      '--moduleResolution', 'bundler',
      path.join(__dirname, 'types-test.tsx')
    ], { encoding: 'utf8' });

    expect(stdout + stderr).toBe('');
    expect(status).toBe(0);
  });
});
