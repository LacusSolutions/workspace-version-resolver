import { describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { resolveWorkspacePaths } from '../src/resolve-workspace-paths';

describe('resolveWorkspacePaths', () => {
  it('resolves glob to directories that have `package.json`', () => {
    const root = mkdtempSync(join(tmpdir(), 'wvr-paths-'));
    const packagesDir = join(root, 'packages');

    mkdirSync(packagesDir, { recursive: true });

    const pkgADir = join(packagesDir, 'a');
    const pkgBDir = join(packagesDir, 'b');

    mkdirSync(pkgADir, { recursive: true });
    mkdirSync(pkgBDir, { recursive: true });
    writeFileSync(join(pkgADir, 'package.json'), '{"name":"a"}');
    writeFileSync(join(pkgBDir, 'package.json'), '{"name":"b"}');

    try {
      const result = resolveWorkspacePaths(root, ['packages/*']);

      expect(result).toHaveLength(2);
      expect(result).toContain(pkgADir);
      expect(result).toContain(pkgBDir);
    } finally {
      rmSync(root, { recursive: true });
    }
  });

  it('filters out directories without `package.json`', () => {
    const root = mkdtempSync(join(tmpdir(), 'wvr-paths-'));
    const packagesDir = join(root, 'packages');

    mkdirSync(packagesDir, { recursive: true });

    const withPkg = join(packagesDir, 'with');
    const withoutPkg = join(packagesDir, 'without');

    mkdirSync(withPkg, { recursive: true });
    mkdirSync(withoutPkg, { recursive: true });
    writeFileSync(join(withPkg, 'package.json'), '{}');

    try {
      const result = resolveWorkspacePaths(root, ['packages/*']);

      expect(result).toEqual([withPkg]);
    } finally {
      rmSync(root, { recursive: true });
    }
  });
});
