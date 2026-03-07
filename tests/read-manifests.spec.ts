import { describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { readManifests } from '../src/read-manifests';

describe('readManifests', () => {
  it('reads manifests and extracts workspace deps', () => {
    const root = mkdtempSync(join(tmpdir(), 'wvr-read-'));
    const pkgDir = join(root, 'pkg-a');

    mkdirSync(pkgDir, { recursive: true });
    writeFileSync(
      join(pkgDir, 'package.json'),
      JSON.stringify({
        name: 'pkg-a',
        version: '1.0.0',
        dependencies: { foo: 'workspace:*', bar: '^2.0.0' },
      }),
    );

    try {
      const result = readManifests([pkgDir]);

      expect(result).toHaveLength(1);

      const pkg = result[0]!;

      expect(pkg.name).toBe('pkg-a');
      expect(pkg.version).toBe('1.0.0');
      expect(pkg.workspaceDeps).toEqual({ foo: 'workspace:*' });
    } finally {
      rmSync(root, { recursive: true });
    }
  });

  it('throws on duplicate package name', () => {
    const root = mkdtempSync(join(tmpdir(), 'wvr-read-'));
    const dir1 = join(root, 'a');
    const dir2 = join(root, 'b');

    mkdirSync(dir1, { recursive: true });
    mkdirSync(dir2, { recursive: true });
    writeFileSync(join(dir1, 'package.json'), '{"name":"same","version":"1.0.0"}');
    writeFileSync(join(dir2, 'package.json'), '{"name":"same","version":"2.0.0"}');

    try {
      expect(() => readManifests([dir1, dir2])).toThrow('Duplicate package name');
    } finally {
      rmSync(root, { recursive: true });
    }
  });
});
